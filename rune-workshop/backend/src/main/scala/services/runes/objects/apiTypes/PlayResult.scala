package services.runes.objects.apiTypes

import io.circe.Codec
import services.runes.objects.Wire

final case class Flow(wire: Wire, element: String, amount: Int) derives Codec.AsObject
final case class GoalResult(node: String, received: Int, required: Int) derives Codec.AsObject
final case class PlayResult(
  status: String,
  code: Option[String],
  message: String,
  node: Option[String],
  flows: Vector[Flow],
  goals: Vector[GoalResult]
) derives Codec.AsObject:
  def cleared: Boolean = status == "cleared"
