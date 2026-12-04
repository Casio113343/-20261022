package services.solver.routes

import services.runes.objects.DispatchSpec
import services.solver.api.SuggestDispatchMessage
import services.solver.objects.DispatchOption
import services.system.api.Endpoint

object SolverRoutes:
  val apiMessages: Vector[Endpoint] =
    Vector(Endpoint.public[DispatchSpec, Vector[DispatchOption], SuggestDispatchMessage](SuggestDispatchMessage.apply))
