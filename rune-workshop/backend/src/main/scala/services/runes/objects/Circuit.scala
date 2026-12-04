package services.runes.objects

import io.circe.Codec

final case class Circuit(wires: Vector[Wire], splits: Map[String, Int]) derives Codec.AsObject
