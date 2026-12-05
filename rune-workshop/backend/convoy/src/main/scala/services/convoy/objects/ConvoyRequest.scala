package services.convoy.objects

import io.circe.Codec

final case class ConvoyId(id: String) derives Codec.AsObject
final case class ConvoyRequest(id: String, version: Int, action: ConvoyAction) derives Codec.AsObject
final case class ConvoyReply(convoy: Option[ConvoyView], error: Option[String]) derives Codec.AsObject
