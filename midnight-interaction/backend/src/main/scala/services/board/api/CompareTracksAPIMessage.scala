package services.board.api

import cats.effect.IO
import io.circe.Decoder
import io.circe.generic.semiauto.deriveDecoder
import java.sql.Connection
import services.board.objects.SyncReport
import services.board.utils.Alignment
import services.system.HttpError
import services.system.api.APIWithTokenMessage

final case class CompareTracksAPIMessage(userId: Long, origin: Int) extends APIWithTokenMessage[SyncReport]:
  def plan(connection: Connection): IO[SyncReport] =
    IO.fromEither(Alignment.compare(origin).left.map(HttpError.BadRequest.apply))

object CompareTracksAPIMessage:
  given Decoder[CompareTracksAPIMessage] = deriveDecoder
