package services.convoy.api

import cats.effect.IO
import services.convoy.objects.*
import services.convoy.utils.ConvoyOperations
import services.system.api.StatelessMessage

final case class OpenConvoyMessage(input: ConvoyId, operations: ConvoyOperations) extends StatelessMessage[ConvoyReply]:
  def plan: IO[ConvoyReply] = operations.open(input.id)
