package services.career.objects

import io.circe.{Codec, Decoder, Encoder}

enum CareerMode(val code: String):
  case City extends CareerMode("city")
  case Convoy extends CareerMode("convoy")

object CareerMode:
  given Codec[CareerMode] = Codec.from(
    Decoder.decodeString.emap(code => values.find(_.code == code).toRight("未知的任务类别")),
    Encoder.encodeString.contramap(_.code)
  )
