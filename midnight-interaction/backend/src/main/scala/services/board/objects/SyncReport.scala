package services.board.objects

import io.circe.{Decoder,Encoder}
import io.circe.generic.semiauto.{deriveDecoder,deriveEncoder}

final case class SyncReport(origin: Int, rows: Vector[FlashMatch], canonical: Option[Int])

object SyncReport:
  given Encoder[SyncReport] = deriveEncoder
  given Decoder[SyncReport] = deriveDecoder
