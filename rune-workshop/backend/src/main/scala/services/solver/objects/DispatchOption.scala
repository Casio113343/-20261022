package services.solver.objects

import io.circe.Codec
import services.runes.objects.*

final case class DispatchOption(label: String, plan: DispatchPlan, reading: DispatchReading) derives Codec.AsObject
