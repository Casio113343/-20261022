package services.solver.api

import cats.effect.IO
import services.runes.objects.DispatchSpec
import services.solver.objects.DispatchAssessment
import services.solver.utils.DispatchSearch
import services.system.api.StatelessMessage

final case class SuggestDispatchMessage(spec: DispatchSpec) extends StatelessMessage[DispatchAssessment]:
  def plan: IO[DispatchAssessment] = IO.delay(DispatchSearch.assess(spec))
