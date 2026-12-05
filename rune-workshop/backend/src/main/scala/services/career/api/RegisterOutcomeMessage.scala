package services.career.api

import cats.effect.IO
import services.career.objects.*
import services.career.utils.CareerOperations
import services.system.api.StatelessMessage

final case class RegisterOutcomeMessage(input: RegisterOutcome, operations: CareerOperations) extends StatelessMessage[CareerReply]:
  def plan: IO[CareerReply] = operations.register(input)
