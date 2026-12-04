package services.runes.objects.apiTypes

import io.circe.Codec
import services.runes.objects.Circuit

final case class HintInput(level: Int, circuit: Circuit, detailed: Boolean) derives Codec.AsObject
