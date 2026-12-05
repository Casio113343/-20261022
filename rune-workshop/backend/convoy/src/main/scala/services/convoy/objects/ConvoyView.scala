package services.convoy.objects

import io.circe.Codec

final case class TileView(position: Position, terrain: String, ice: Option[String], used: Boolean)
  derives Codec.AsObject

final case class ConvoyView(
  id: String, position: Position, version: Int, fuel: Int, heat: Int, hull: Int, cargo: Int,
  stage: String, weather: String, deadline: Int, tiles: Vector[TileView], log: Vector[String],
  depotFuel: Int, shelterHeat: Int
) derives Codec.AsObject
