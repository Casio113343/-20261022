package services.career.routes

import services.career.api.*
import services.career.objects.*
import services.career.utils.CareerOperations
import services.system.api.{Endpoint, PerkCheck, PerkDecision}

object CareerRoutes:
  def apiMessages(operations: CareerOperations): Vector[Endpoint] = Vector(
    Endpoint.noInput[CareerReply, StartCareerMessage](StartCareerMessage(operations)),
    Endpoint.public[CareerId, CareerReply, OpenCareerMessage](OpenCareerMessage(_, operations)),
    Endpoint.public[RegisterOutcome, CareerReply, RegisterOutcomeMessage](RegisterOutcomeMessage(_, operations)),
    Endpoint.public[PerkCheck, PerkDecision, CheckPerkMessage](CheckPerkMessage(_, operations))
  )
