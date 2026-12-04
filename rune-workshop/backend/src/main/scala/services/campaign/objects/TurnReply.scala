package services.campaign.objects

import io.circe.Codec

final case class TurnReply(city: Option[CityView], record: Option[TurnRecord], error: Option[String])
  derives Codec.AsObject
