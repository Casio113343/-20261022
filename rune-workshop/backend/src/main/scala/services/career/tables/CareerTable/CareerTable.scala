package services.career.tables

import cats.effect.{IO, Resource}
import java.sql.Connection
import java.util.UUID

object CareerTable:
  private val insertSql = "INSERT INTO rune_career (id) VALUES (?)"
  def insert(connection: Connection, id: UUID): IO[Unit] =
    Resource.fromAutoCloseable(IO.blocking(connection.prepareStatement(insertSql))).use { stmt =>
      IO.blocking { stmt.setObject(1, id); stmt.executeUpdate() }.void
    }

  private val existsSql = "SELECT 1 FROM rune_career WHERE id = ?"
  def exists(connection: Connection, id: UUID): IO[Boolean] =
    Resource.fromAutoCloseable(IO.blocking(connection.prepareStatement(existsSql))).use { stmt =>
      IO.blocking(stmt.setObject(1, id)) *>
        Resource.fromAutoCloseable(IO.blocking(stmt.executeQuery())).use(rows => IO.blocking(rows.next()))
    }
