package services.board.objects

import io.circe.{Encoder, Decoder}
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}

final case class Layout(positions: Vector[Point], zoom: Double, pan: Point, pairs: Vector[Vector[Int]])

object Layout:
  given Encoder[Layout] = deriveEncoder
  given Decoder[Layout] = deriveDecoder
