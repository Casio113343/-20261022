package services.campaign.objects

import io.circe.Codec
import services.runes.objects.*

final case class TurnRecord(day: ColdDay, plan: DispatchPlan, reading: DispatchReading, effects: Vector[String])
  derives Codec.AsObject
