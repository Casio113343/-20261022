package services.board.objects

import io.circe.{Encoder, Decoder}
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}

final case class Snapshot(revision: Long, state: BoardState, verdicts: Vector[Verdict])

object Snapshot:
  given Encoder[Snapshot] = deriveEncoder
  given Decoder[Snapshot] = deriveDecoder
