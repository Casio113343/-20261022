package services.campaign.objects

import io.circe.Codec

final case class CityReply(city: Option[CityView], error: Option[String])
  derives Codec.AsObject
