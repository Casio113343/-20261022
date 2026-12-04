package services.campaign.objects

import io.circe.Codec

final case class CityInput(id: String) derives Codec.AsObject
