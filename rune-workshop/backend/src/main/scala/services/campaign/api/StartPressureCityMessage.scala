package services.campaign.api

import cats.effect.IO
import services.campaign.objects.CityReply
import services.campaign.utils.CampaignOperations
import services.system.api.{DepartureSelection, StatelessMessage}

final case class StartPressureCityMessage(input: DepartureSelection, operations: CampaignOperations) extends StatelessMessage[CityReply]:
  def plan: IO[CityReply] = operations.create(pressure = true, input)
