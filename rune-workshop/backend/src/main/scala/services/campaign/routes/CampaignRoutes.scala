package services.campaign.routes

import services.campaign.api.*
import services.campaign.objects.*
import services.campaign.utils.CampaignOperations
import services.system.api.Endpoint

object CampaignRoutes:
  def apiMessages(operations: CampaignOperations): Vector[Endpoint] = Vector(
    Endpoint.noInput[CityReply, StartCityMessage](StartCityMessage(operations)),
    Endpoint.noInput[CityReply, StartPressureCityMessage](StartPressureCityMessage(operations)),
    Endpoint.public[CityInput, CityReply, OpenCityMessage](OpenCityMessage(_, operations)),
    Endpoint.public[TurnInput, TurnReply, PreviewTurnMessage](PreviewTurnMessage(_, operations)),
    Endpoint.public[TurnInput, TurnReply, DeployTurnMessage](DeployTurnMessage(_, operations)),
    Endpoint.public[CityInput, AdviceReply, AdviseCityMessage](AdviseCityMessage(_, operations))
  )
