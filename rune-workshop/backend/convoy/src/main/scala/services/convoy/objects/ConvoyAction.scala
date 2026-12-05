package services.convoy.objects

import io.circe.{Codec, Decoder, Encoder}

enum ActionKind(val code: String):
  case Move extends ActionKind("move")
  case Scout extends ActionKind("scout")
  case Resupply extends ActionKind("resupply")
  case Shelter extends ActionKind("shelter")

object ActionKind:
  given Codec[ActionKind] = Codec.from(
    Decoder.decodeString.emap(code => values.find(_.code == code).toRight("未知的护送操作")),
    Encoder.encodeString.contramap(_.code)
  )

final case class ConvoyAction(kind: ActionKind, target: Option[Position]) derives Codec.AsObject
