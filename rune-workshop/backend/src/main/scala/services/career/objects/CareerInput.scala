package services.career.objects

import io.circe.Codec

final case class CareerId(id: String) derives Codec.AsObject
final case class RegisterOutcome(profileId: String, mode: CareerMode, runId: String) derives Codec.AsObject
final case class CareerReply(profile: Option[CareerView], message: Option[String], registered: Option[Boolean] = None)
  derives Codec.AsObject
