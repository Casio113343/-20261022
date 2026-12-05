package services.convoy.tables

import cats.effect.{IO, Resource}
import java.sql.Connection

object ConvoyTableInitializer:
  private val initializeSql = """CREATE TABLE IF NOT EXISTS rune_convoy_save (
    id uuid PRIMARY KEY, version integer NOT NULL CHECK (version >= 0), state jsonb NOT NULL
  )"""

  def initialize(connection: Connection): IO[Unit] =
    Resource.fromAutoCloseable(IO.blocking(connection.prepareStatement(initializeSql)))
      .use(statement => IO.blocking(statement.execute()).void)
