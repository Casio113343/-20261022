package services.campaign.api

import cats.effect.IO
import services.campaign.objects.*
import services.campaign.utils.CampaignOperations
import services.system.api.StatelessMessage

final case class OpenCityMessage(input: CityInput, operations: CampaignOperations) extends StatelessMessage[CityReply]:
  def plan: IO[CityReply] = operations.open(input.id)
