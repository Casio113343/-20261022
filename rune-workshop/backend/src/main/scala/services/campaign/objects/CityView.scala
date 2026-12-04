package services.campaign.objects

import io.circe.Codec

final case class CityView(id: String, stage: String, maximumDay: Int, day: Option[ColdDay], state: CityState)
  derives Codec.AsObject
