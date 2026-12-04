package services.runes.objects

import io.circe.{Codec, Decoder, Encoder}

enum ConverterMode(val code: String):
  case Overdrive extends ConverterMode("overdrive")
  case Service extends ConverterMode("service")

object ConverterMode:
  given Codec[ConverterMode] = Codec.from(
    Decoder.decodeString.emap(code => values.find(_.code == code).toRight("未知的转化器操作")),
    Encoder.encodeString.contramap(_.code)
  )
