package services.campaign.tables

import cats.effect.{IO, Resource}
import io.circe.parser.decode
import io.circe.syntax.*
import java.sql.Connection
import java.util.UUID
import services.campaign.objects.CityState

object CityTable:
  private val insertSql = "INSERT INTO rune_city_save (id, version, state) VALUES (?, ?, CAST(? AS jsonb))"
  def insert(connection: Connection, id: UUID, state: CityState): IO[Unit] =
    Resource.fromAutoCloseable(IO.blocking(connection.prepareStatement(insertSql))).use { statement =>
      IO.blocking {
        statement.setObject(1, id)
        statement.setInt(2, state.version)
        statement.setString(3, state.asJson.noSpaces)
        statement.executeUpdate()
      }.void
    }

  private val loadSql = "SELECT state FROM rune_city_save WHERE id = ?"
  def load(connection: Connection, id: UUID): IO[Option[CityState]] =
    Resource.fromAutoCloseable(IO.blocking(connection.prepareStatement(loadSql))).use { statement =>
      IO.blocking(statement.setObject(1, id)) *>
        Resource.fromAutoCloseable(IO.blocking(statement.executeQuery())).use { rows =>
          IO.blocking(Option.when(rows.next())(rows.getString(1))).flatMap {
            case None => IO.pure(None)
            case Some(raw) => IO.fromEither(decode[CityState](raw)).map(Some(_))
          }
        }
    }

  private val advanceSql = "UPDATE rune_city_save SET version = ?, state = CAST(? AS jsonb) WHERE id = ? AND version = ?"
  def advance(connection: Connection, id: UUID, expected: Int, state: CityState): IO[Boolean] =
    Resource.fromAutoCloseable(IO.blocking(connection.prepareStatement(advanceSql))).use { statement =>
      IO.blocking {
        statement.setInt(1, state.version)
        statement.setString(2, state.asJson.noSpaces)
        statement.setObject(3, id)
        statement.setInt(4, expected)
        statement.executeUpdate() == 1
      }
    }
