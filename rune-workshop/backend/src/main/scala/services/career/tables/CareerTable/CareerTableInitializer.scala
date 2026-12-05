package services.career.tables

import cats.effect.{IO, Resource}
import java.sql.Connection

object CareerTableInitializer:
  private val initializeSql = """CREATE TABLE IF NOT EXISTS rune_career (
    id uuid PRIMARY KEY
  )"""
  def initialize(connection: Connection): IO[Unit] =
    Resource.fromAutoCloseable(IO.blocking(connection.prepareStatement(initializeSql)))
      .use(statement => IO.blocking(statement.execute()).void)
