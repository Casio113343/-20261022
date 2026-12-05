package services.career.tables

import cats.effect.{IO, Resource}
import java.sql.Connection

object CareerRecordTableInitializer:
  private val initializeSql = """CREATE TABLE IF NOT EXISTS rune_career_record (
    mode text NOT NULL CHECK (mode IN ('city','convoy')),
    run_id uuid NOT NULL,
    profile_id uuid NOT NULL REFERENCES rune_career(id),
    title text NOT NULL,
    xp integer NOT NULL CHECK (xp > 0),
    recorded_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (mode, run_id)
  )"""
  def initialize(connection: Connection): IO[Unit] =
    Resource.fromAutoCloseable(IO.blocking(connection.prepareStatement(initializeSql)))
      .use(statement => IO.blocking(statement.execute()).void)
