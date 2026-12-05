package services.career.api

import cats.effect.IO
import services.career.objects.*
import services.career.utils.CareerOperations
import services.system.api.StatelessMessage

final case class OpenCareerMessage(input: CareerId, operations: CareerOperations) extends StatelessMessage[CareerReply]:
  def plan: IO[CareerReply] = operations.open(input.id)
