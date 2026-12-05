package services.convoy.api

import cats.effect.IO
import services.convoy.objects.ConvoyReply
import services.convoy.utils.ConvoyOperations
import services.system.api.{DepartureSelection, StatelessMessage}

final case class StartConvoyMessage(input: DepartureSelection, operations: ConvoyOperations) extends StatelessMessage[ConvoyReply]:
  def plan: IO[ConvoyReply] = operations.start(input)
