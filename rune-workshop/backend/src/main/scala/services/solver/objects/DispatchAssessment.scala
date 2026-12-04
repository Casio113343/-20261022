package services.solver.objects

import io.circe.Codec

final case class DispatchAssessment(maximumMet: Int) derives Codec.AsObject
