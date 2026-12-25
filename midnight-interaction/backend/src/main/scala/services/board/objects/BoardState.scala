package services.board.objects

import io.circe.{Encoder, Decoder}
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}

final case class BoardState(notes: Vector[Theory], layouts: Vector[Layout], routes: Vector[String], offset: Option[Int])

object BoardState:
  given Encoder[BoardState] = deriveEncoder
  given Decoder[BoardState] = deriveDecoder
