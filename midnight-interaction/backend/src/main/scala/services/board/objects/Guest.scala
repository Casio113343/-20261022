package services.board.objects

import io.circe.{Encoder, Decoder}
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}

final case class Guest(userToken: String, board: Snapshot)

object Guest:
  given Encoder[Guest] = deriveEncoder
  given Decoder[Guest] = deriveDecoder
