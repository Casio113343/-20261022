package services.runes.routes

import services.runes.api.*
import services.runes.objects.apiTypes.*
import services.system.api.Endpoint

object RuneRoutes:
  val apiMessages: Vector[Endpoint] =
    Vector(
      Endpoint.noInput[Vector[LevelView], ListLevelsMessage](ListLevelsMessage()),
      Endpoint.public[RunCircuitInput, PlayResult, RunCircuitMessage](RunCircuitMessage.apply),
      Endpoint.public[HintInput, HintResult, GetHintMessage](GetHintMessage.apply)
    )
