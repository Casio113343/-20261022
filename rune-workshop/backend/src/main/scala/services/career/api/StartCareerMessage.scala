package services.career.api

import cats.effect.IO
import services.career.objects.CareerReply
import services.career.utils.CareerOperations
import services.system.api.StatelessMessage

final case class StartCareerMessage(operations: CareerOperations) extends StatelessMessage[CareerReply]:
  def plan: IO[CareerReply] = operations.start
