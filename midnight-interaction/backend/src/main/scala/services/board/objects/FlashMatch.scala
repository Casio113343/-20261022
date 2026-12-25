package services.board.objects

import io.circe.{Decoder,Encoder}
import io.circe.generic.semiauto.{deriveDecoder,deriveEncoder}

final case class FlashMatch(local: Int, projected: Int, nearest: Int, delta: Int)

object FlashMatch:
  given Encoder[FlashMatch] = deriveEncoder
  given Decoder[FlashMatch] = deriveDecoder
