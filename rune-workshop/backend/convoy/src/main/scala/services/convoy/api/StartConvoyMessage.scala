package services.convoy.api

import cats.effect.IO
import services.convoy.objects.ConvoyReply
import services.convoy.utils.ConvoyOperations
import services.system.api.StatelessMessage

final case class StartConvoyMessage(operations: ConvoyOperations) extends StatelessMessage[ConvoyReply]:
  def plan: IO[ConvoyReply] = operations.start
