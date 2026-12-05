package services.convoy.objects

import io.circe.Codec

final case class ConvoyState(
  position: Position,
  version: Int,
  fuel: Int,
  heat: Int,
  hull: Int,
  cargo: Int,
  fragileIce: Vector[Position],
  observed: Vector[Position],
  serviced: Vector[Position],
  log: Vector[String],
  scenario: Option[ConvoyScenario] = None
) derives Codec.AsObject
