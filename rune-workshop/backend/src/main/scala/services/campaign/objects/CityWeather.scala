package services.campaign.objects

import io.circe.Codec

final case class CityWeather(name: String, event: String, fire: Int, loss: Int, hospital: Int, pump: Int, bridge: Int)
  derives Codec.AsObject
