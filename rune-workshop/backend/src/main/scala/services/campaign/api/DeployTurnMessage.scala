package services.campaign.api

import cats.effect.IO
import services.campaign.objects.*
import services.campaign.utils.CampaignOperations
import services.system.api.StatelessMessage

final case class DeployTurnMessage(input: TurnInput, operations: CampaignOperations) extends StatelessMessage[TurnReply]:
  def plan: IO[TurnReply] = operations.turn(input, deploy = true)
