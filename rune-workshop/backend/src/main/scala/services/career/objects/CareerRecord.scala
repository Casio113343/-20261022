package services.career.objects

import io.circe.Codec

final case class CareerRecord(mode: CareerMode, title: String, xp: Int) derives Codec.AsObject
