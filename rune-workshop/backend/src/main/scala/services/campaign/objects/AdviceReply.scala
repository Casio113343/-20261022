package services.campaign.objects

import io.circe.Codec
import services.solver.objects.DispatchAssessment

final case class AdviceReply(assessment: Option[DispatchAssessment], error: Option[String]) derives Codec.AsObject
