package services.runes.objects

import io.circe.Codec

final case class DispatchSpec(
  fire: Int, loss: Int, battery: Int, fuel: Int, hospital: Int, pump: Int, bridge: Int
) derives Codec.AsObject
