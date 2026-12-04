package services.runes.api

import cats.effect.IO
import services.runes.objects.apiTypes.*
import services.runes.utils.{HintSolver, LevelCatalog}
import services.system.api.StatelessMessage

final case class GetHintMessage(input: HintInput) extends StatelessMessage[HintResult]:
  def plan: IO[HintResult] = IO.delay {
    LevelCatalog.find(input.level) match
      case None => HintResult("找不到这个关卡。", None)
      case Some(level) if !input.detailed => HintResult(level.clue, None)
      case Some(level) =>
        val solution = HintSolver.solve(level, input.circuit)
        val message = if solution.nonEmpty then "已找到一条可行线路。你可以载入它，再亲自运行。" else "没有找到满足要求的线路。"
        HintResult(message, solution)
  }
