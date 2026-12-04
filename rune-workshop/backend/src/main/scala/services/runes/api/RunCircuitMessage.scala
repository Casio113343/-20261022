package services.runes.api

import cats.effect.IO
import services.runes.objects.apiTypes.*
import services.runes.utils.{CircuitEngine, LevelCatalog}
import services.system.api.StatelessMessage

final case class RunCircuitMessage(input: RunCircuitInput) extends StatelessMessage[PlayResult]:
  def plan: IO[PlayResult] = IO.delay {
    LevelCatalog.find(input.level).fold(
      PlayResult("invalid", Some("unknown_level"), "找不到这个关卡。", None, Vector.empty, Vector.empty)
    )(level => CircuitEngine.run(level, input.circuit))
  }
