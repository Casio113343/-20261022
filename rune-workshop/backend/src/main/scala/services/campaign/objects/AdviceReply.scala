package services.campaign.objects

import io.circe.Codec
import services.solver.objects.DispatchOption

final case class AdviceReply(options: Vector[DispatchOption], error: Option[String]) derives Codec.AsObject
