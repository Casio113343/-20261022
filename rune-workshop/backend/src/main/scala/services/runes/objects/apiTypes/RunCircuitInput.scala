package services.runes.objects.apiTypes

import io.circe.Codec
import services.runes.objects.Circuit

final case class RunCircuitInput(level: Int, circuit: Circuit) derives Codec.AsObject
