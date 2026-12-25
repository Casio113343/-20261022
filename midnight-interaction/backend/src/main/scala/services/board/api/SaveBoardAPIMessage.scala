package services.board.api

import cats.effect.IO
import io.circe.Decoder
import io.circe.generic.semiauto.deriveDecoder
import services.system.{HttpError}
import services.system.api.APIWithTokenMessage
import services.board.objects.{BoardState,Snapshot}
import services.board.tables.Board.BoardTable
import services.board.utils.Rules
import java.sql.Connection

final case class SaveBoardAPIMessage(userId: Long, revision: Long, state: BoardState)
    extends APIWithTokenMessage[Snapshot]:
  def plan(connection: Connection): IO[Snapshot] =
    IO.fromEither(Rules.validate(state).left.map(HttpError.BadRequest.apply))
      .flatMap(valid => BoardTable.save(connection,userId,revision,valid))

object SaveBoardAPIMessage:
  given Decoder[SaveBoardAPIMessage] = deriveDecoder
