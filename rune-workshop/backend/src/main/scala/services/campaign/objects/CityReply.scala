package services.campaign.objects

import io.circe.Codec
import services.solver.objects.DispatchOption

final case class CityReply(city: Option[CityView], error: Option[String], options: Vector[DispatchOption] = Vector.empty)
  derives Codec.AsObject
