package services.career.objects

import io.circe.Codec

final case class CareerView(
  id: String, level: Int, title: String, cityXp: Int, convoyXp: Int, totalXp: Int,
  unlocked: Vector[String], records: Vector[CareerRecord]
) derives Codec.AsObject
