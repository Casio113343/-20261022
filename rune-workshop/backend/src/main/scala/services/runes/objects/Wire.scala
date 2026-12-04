package services.runes.objects

import io.circe.Codec

final case class Wire(from: Port, to: Port) derives Codec.AsObject
