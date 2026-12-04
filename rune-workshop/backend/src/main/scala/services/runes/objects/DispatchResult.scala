package services.runes.objects

import io.circe.Codec

final case class DispatchResult(reading: Option[DispatchReading], error: Option[String]) derives Codec.AsObject
