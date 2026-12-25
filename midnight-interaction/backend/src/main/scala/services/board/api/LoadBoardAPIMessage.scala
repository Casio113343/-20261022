package services.board.api

import cats.effect.IO
import io.circe.Decoder
import io.circe.generic.semiauto.deriveDecoder
import services.system.api.APIWithTokenMessage
import services.board.objects.Snapshot
import services.board.tables.Board.BoardTable
import java.sql.Connection

final case class LoadBoardAPIMessage(userId: Long) extends APIWithTokenMessage[Snapshot]:
  def plan(connection: Connection): IO[Snapshot] = BoardTable.load(connection,userId)

object LoadBoardAPIMessage:
  given Decoder[LoadBoardAPIMessage] = deriveDecoder
