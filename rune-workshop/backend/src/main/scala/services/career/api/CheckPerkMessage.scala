package services.career.api

import cats.effect.IO
import services.career.utils.CareerOperations
import services.system.api.{PerkCheck, PerkDecision, StatelessMessage}

final case class CheckPerkMessage(input: PerkCheck, operations: CareerOperations) extends StatelessMessage[PerkDecision]:
  def plan: IO[PerkDecision] = operations.check(input)
