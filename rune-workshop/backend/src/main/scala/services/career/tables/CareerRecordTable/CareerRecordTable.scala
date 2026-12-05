package services.career.tables

import cats.effect.{IO, Resource}
import java.sql.Connection
import java.util.UUID
import services.career.objects.*

object CareerRecordTable:
  private val insertSql = """INSERT INTO rune_career_record (mode, run_id, profile_id, title, xp)
    VALUES (?, ?, ?, ?, ?) ON CONFLICT (mode, run_id) DO NOTHING"""
  def insert(connection: Connection, profile: UUID, run: UUID, record: CareerRecord): IO[Boolean] =
    Resource.fromAutoCloseable(IO.blocking(connection.prepareStatement(insertSql))).use { stmt =>
      IO.blocking {
        stmt.setString(1, record.mode.code)
        stmt.setObject(2, run)
        stmt.setObject(3, profile)
        stmt.setString(4, record.title)
        stmt.setInt(5, record.xp)
        stmt.executeUpdate() == 1
      }
    }

  private val listSql = """SELECT mode, title, xp FROM rune_career_record WHERE profile_id = ?
    ORDER BY recorded_at DESC, run_id"""
  def list(connection: Connection, profile: UUID): IO[Vector[CareerRecord]] =
    Resource.fromAutoCloseable(IO.blocking(connection.prepareStatement(listSql))).use { stmt =>
      IO.blocking(stmt.setObject(1, profile)) *>
        Resource.fromAutoCloseable(IO.blocking(stmt.executeQuery())).use { rows =>
          def next(records: Vector[CareerRecord]): IO[Vector[CareerRecord]] =
            IO.blocking {
              Option.when(rows.next()) {
                val mode = if rows.getString("mode") == "city" then CareerMode.City else CareerMode.Convoy
                CareerRecord(mode, rows.getString("title"), rows.getInt("xp"))
              }
            }.flatMap {
              case Some(record) => next(records :+ record)
              case None => IO.pure(records)
            }
          next(Vector.empty)
        }
    }
