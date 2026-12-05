package services.campaign.objects

import io.circe.Codec

final case class CityState(
  version: Int, integrity: Int, wardReserve: Int, battery: Int, fuel: Int,
  pumpOnline: Boolean, bridgeOnline: Boolean, hospitalOnline: Boolean, history: Vector[TurnRecord],
  wear: Option[Int] = None, scenario: Option[Vector[CityWeather]] = None
) derives Codec.AsObject
