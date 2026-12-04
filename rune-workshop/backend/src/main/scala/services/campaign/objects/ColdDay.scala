package services.campaign.objects

import io.circe.Codec
import services.runes.objects.DispatchSpec

final case class ColdDay(number: Int, name: String, event: String, spec: DispatchSpec) derives Codec.AsObject
