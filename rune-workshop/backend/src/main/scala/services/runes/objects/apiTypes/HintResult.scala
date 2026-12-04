package services.runes.objects.apiTypes

import io.circe.Codec

final case class HintResult(message: String) derives Codec.AsObject
