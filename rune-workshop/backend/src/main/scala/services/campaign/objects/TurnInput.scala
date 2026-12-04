package services.campaign.objects

import io.circe.Codec
import services.runes.objects.DispatchPlan

final case class TurnInput(id: String, version: Int, plan: DispatchPlan) derives Codec.AsObject
