package services.convoy.routes

import services.convoy.api.*
import services.convoy.objects.*
import services.convoy.utils.ConvoyOperations
import services.system.api.{DepartureSelection, Endpoint}

object ConvoyRoutes:
  def apiMessages(operations: ConvoyOperations): Vector[Endpoint] = Vector(
    Endpoint.public[DepartureSelection, ConvoyReply, StartConvoyMessage](StartConvoyMessage(_, operations)),
    Endpoint.public[ConvoyId, ConvoyReply, OpenConvoyMessage](OpenConvoyMessage(_, operations)),
    Endpoint.public[ConvoyRequest, ConvoyReply, ActConvoyMessage](ActConvoyMessage(_, operations))
  )
