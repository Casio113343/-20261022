package services.campaign.api

import cats.effect.IO
import services.campaign.objects.*
import services.campaign.utils.CampaignOperations
import services.system.api.StatelessMessage

final case class AdviseCityMessage(input: CityInput, operations: CampaignOperations) extends StatelessMessage[AdviceReply]:
  def plan: IO[AdviceReply] = operations.advice(input.id)
