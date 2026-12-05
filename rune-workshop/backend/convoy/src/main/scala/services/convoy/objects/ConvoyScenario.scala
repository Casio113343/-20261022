package services.convoy.objects

import io.circe.Codec

final case class ConvoyScenario(
  terrain: Vector[Vector[Terrain]], stormTurns: Set[Int], depotFuel: Int, shelterHeat: Int
) derives Codec.AsObject:
  def tile(position: Position): Option[Terrain] =
    terrain.lift(position.y).flatMap(_.lift(position.x))

  def positions: Vector[(Position, Terrain)] =
    terrain.zipWithIndex.flatMap { case (row, y) =>
      row.zipWithIndex.map { case (field, x) => Position(x, y) -> field }
    }
