package services.convoy.routes

import services.convoy.api.*
import services.convoy.objects.*
import services.convoy.utils.ConvoyOperations
import services.system.api.Endpoint

object ConvoyRoutes:
  def apiMessages(operations: ConvoyOperations): Vector[Endpoint] = Vector(
    Endpoint.noInput[ConvoyReply, StartConvoyMessage](StartConvoyMessage(operations)),
    Endpoint.public[ConvoyId, ConvoyReply, OpenConvoyMessage](OpenConvoyMessage(_, operations)),
    Endpoint.public[ConvoyRequest, ConvoyReply, ActConvoyMessage](ActConvoyMessage(_, operations))
  )
