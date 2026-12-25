package services.board.objects

import io.circe.{Encoder, Decoder}
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}

final case class Verdict(passed: Boolean, message: String)

object Verdict:
  given Encoder[Verdict] = deriveEncoder
  given Decoder[Verdict] = deriveDecoder
