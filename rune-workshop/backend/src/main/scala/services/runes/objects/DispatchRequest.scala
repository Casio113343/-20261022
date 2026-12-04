package services.runes.objects

import io.circe.Codec

final case class DispatchRequest(spec: DispatchSpec, plan: DispatchPlan) derives Codec.AsObject
