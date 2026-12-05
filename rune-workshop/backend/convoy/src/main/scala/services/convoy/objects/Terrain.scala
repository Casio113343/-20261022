package services.convoy.objects

import io.circe.{Codec, Decoder, Encoder}

enum Terrain(val code: String, val fuelCost: Int, val sheltered: Boolean = false):
  case Road extends Terrain("road", 1)
  case Snow extends Terrain("snow", 2)
  case Ice extends Terrain("ice", 1)
  case Camp extends Terrain("camp", 1, true)
  case Depot extends Terrain("depot", 1, true)
  case Start extends Terrain("start", 1, true)
  case Hospital extends Terrain("hospital", 1, true)
  case Blocked extends Terrain("blocked", 0)

object Terrain:
  given Codec[Terrain] = Codec.from(
    Decoder.decodeString.emap(code => values.find(_.code == code).toRight("未知地形")),
    Encoder.encodeString.contramap(_.code)
  )
