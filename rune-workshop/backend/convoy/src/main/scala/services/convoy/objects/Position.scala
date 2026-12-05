package services.convoy.objects

import io.circe.Codec

final case class Position(x: Int, y: Int) derives Codec.AsObject:
  def adjacent(other: Position): Boolean = math.abs(x - other.x) + math.abs(y - other.y) == 1
