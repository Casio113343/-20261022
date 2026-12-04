package services.runes.objects

import io.circe.Codec

final case class DispatchPlan(
  hospitalFire: Int, pumpCold: Int, batteryChange: Int, useFuel: Boolean
) derives Codec.AsObject
