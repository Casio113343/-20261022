package services.board.tables.Board

import cats.effect.{IO, Resource}
import cats.syntax.all.*
import io.circe.parser.decode
import io.circe.syntax.*
import java.sql.{Connection,PreparedStatement}
import java.util.UUID
import services.board.objects.*
import services.board.utils.Rules
import services.system.HttpError

object BoardTable:
  private def statement(c: Connection, sql: String): Resource[IO,PreparedStatement] =
    Resource.fromAutoCloseable(IO.blocking(c.prepareStatement(sql)))

  private val insert = "INSERT INTO midnight_case01(token,state) VALUES (?,?::jsonb)"
  def create(c: Connection, token: UUID, state: BoardState): IO[Unit] =
    statement(c,insert).use(p => IO.blocking {
      p.setObject(1,token)
      p.setString(2,state.asJson.noSpaces)
      p.executeUpdate()
    }).void

  private val identify = "SELECT owner_id FROM midnight_case01 WHERE token=?"
  def resolve(c: Connection, key: String): IO[Long] =
    IO(UUID.fromString(key)).adaptError(_ => HttpError.Unauthorized("无效的调查凭据")).flatMap { token =>
      statement(c,identify).use { p =>
        Resource.fromAutoCloseable(IO.blocking {
          p.setObject(1,token)
          p.executeQuery()
        }).use(rs => IO.blocking {
          if rs.next() then rs.getLong(1) else throw HttpError.Unauthorized("调查凭据已失效")
        })
      }
    }

  private val read = "SELECT revision,state FROM midnight_case01 WHERE owner_id=?"
  def load(c: Connection, owner: Long): IO[Snapshot] =
    statement(c,read).use { p =>
      Resource.fromAutoCloseable(IO.blocking {
        p.setLong(1,owner)
        p.executeQuery()
      }).use(rs => IO.blocking {
        if rs.next() then (rs.getLong(1),rs.getString(2)) else throw HttpError.NotFound("案卷不存在")
      }).flatMap { (rev,raw) =>
        IO.fromEither(decode[BoardState](raw)).map(s => Rules.snapshot(rev,s))
      }
    }

  private val update = """UPDATE midnight_case01 SET revision=revision+1, state=?::jsonb
                          WHERE owner_id=? AND revision=?"""
  def save(c: Connection, owner: Long, revision: Long, state: BoardState): IO[Snapshot] =
    statement(c,update).use(p => IO.blocking {
      p.setString(1,state.asJson.noSpaces)
      p.setLong(2,owner)
      p.setLong(3,revision)
      p.executeUpdate()
    }).flatMap {
      case 1 => IO.pure(Rules.snapshot(revision+1,state))
      case _ => load(c,owner).flatMap { current =>
        if current.revision == revision+1 && current.state == state then IO.pure(current)
        else IO.raiseError(HttpError.Conflict("案卷已在其他窗口更新，请重新载入。"))
      }
    }
