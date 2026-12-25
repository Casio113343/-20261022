package services.board.api

import cats.effect.IO
import services.system.api.NoRequestMessage
import services.board.objects.Guest
import services.board.tables.Board.BoardTable
import services.board.utils.Rules
import java.sql.Connection
import java.util.UUID

final case class CreateBoardAPIMessage() extends NoRequestMessage[Guest]:
  def plan(connection: Connection): IO[Guest] =
    IO.blocking(UUID.randomUUID()).flatMap { key =>
      BoardTable.create(connection,key,Rules.initial).as(Guest(key.toString,Rules.snapshot(0,Rules.initial)))
    }
