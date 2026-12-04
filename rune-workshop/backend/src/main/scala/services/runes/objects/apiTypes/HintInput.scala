package services.runes.objects.apiTypes

import io.circe.Codec

final case class HintInput(level: Int) derives Codec.AsObject
