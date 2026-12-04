package services.runes.api

import cats.effect.IO
import services.runes.objects.*
import services.runes.utils.DispatchRules
import services.system.api.StatelessMessage

final case class EvaluateDispatchMessage(input: DispatchRequest) extends StatelessMessage[DispatchResult]:
  def plan: IO[DispatchResult] = IO.delay {
    DispatchRules.evaluate(input.spec, input.plan).fold(
      error => DispatchResult(None, Some(error)),
      reading => DispatchResult(Some(reading), None)
    )
  }
