package services.runes.objects

import io.circe.Codec

final case class DispatchReading(
  hospital: Int, pump: Int, bridge: Int, converted: Int, battery: Int, fuelSpent: Int
) derives Codec.AsObject
