package services.board.tables.Board

import cats.effect.{IO,Resource}
import java.sql.Connection

object BoardTableInitializer:
  private val schema = """CREATE TABLE IF NOT EXISTS midnight_case01 (
    owner_id BIGSERIAL PRIMARY KEY, token UUID NOT NULL UNIQUE,
    revision BIGINT NOT NULL DEFAULT 0 CHECK(revision >= 0), state JSONB NOT NULL
  )"""
  def initialize(c: Connection): IO[Unit] =
    Resource.fromAutoCloseable(IO.blocking(c.createStatement())).use(st => IO.blocking(st.execute(schema)).void)
