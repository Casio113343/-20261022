package services.board.objects

import io.circe.{Encoder, Decoder}
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}

final case class Theory(links: Vector[Int], answer: String, checked: Boolean)

object Theory:
  given Encoder[Theory] = deriveEncoder
  given Decoder[Theory] = deriveDecoder
