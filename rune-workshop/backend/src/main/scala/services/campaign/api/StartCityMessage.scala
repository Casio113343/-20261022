package services.campaign.api

import cats.effect.IO
import services.campaign.objects.CityReply
import services.campaign.utils.CampaignOperations
import services.system.api.StatelessMessage

final case class StartCityMessage(operations: CampaignOperations) extends StatelessMessage[CityReply]:
  def plan: IO[CityReply] = operations.create(pressure = false)
