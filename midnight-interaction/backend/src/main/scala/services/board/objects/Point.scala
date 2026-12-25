package services.board.objects

import io.circe.{Encoder, Decoder}
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}

final case class Point(x: Double, y: Double)

object Point:
  given Encoder[Point] = deriveEncoder
  given Decoder[Point] = deriveDecoder
