package services.runes.objects.apiTypes

import io.circe.Codec
import services.runes.objects.Circuit

final case class HintResult(message: String, solution: Option[Circuit]) derives Codec.AsObject
