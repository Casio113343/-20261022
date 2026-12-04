package services.solver.api

import cats.effect.IO
import services.runes.objects.DispatchSpec
import services.solver.objects.DispatchOption
import services.solver.utils.DispatchSearch
import services.system.api.StatelessMessage

final case class SuggestDispatchMessage(spec: DispatchSpec) extends StatelessMessage[Vector[DispatchOption]]:
  def plan: IO[Vector[DispatchOption]] = IO.delay(DispatchSearch.solve(spec))
