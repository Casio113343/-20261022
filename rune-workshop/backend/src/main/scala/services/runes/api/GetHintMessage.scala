package services.runes.api

import cats.effect.IO
import services.runes.objects.apiTypes.*
import services.runes.utils.LevelCatalog
import services.system.api.StatelessMessage

final case class GetHintMessage(input: HintInput) extends StatelessMessage[HintResult]:
  def plan: IO[HintResult] = IO.delay {
    HintResult(LevelCatalog.find(input.level).fold("找不到这个关卡。")(_.clue))
  }
