package services.runes.objects

import io.circe.Codec

final case class Port(node: String, index: Int) derives Codec.AsObject
