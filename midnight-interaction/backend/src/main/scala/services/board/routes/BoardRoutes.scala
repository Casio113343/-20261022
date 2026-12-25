package services.board.routes

import services.board.api.*
import services.board.objects.*
import services.system.api.RegisteredAPIMessage

object BoardRoutes:
  val messages: List[RegisteredAPIMessage] = List(
    RegisteredAPIMessage.apiWithToken[CompareTracksAPIMessage,SyncReport],
    RegisteredAPIMessage.noRequest[CreateBoardAPIMessage,Guest](CreateBoardAPIMessage()),
    RegisteredAPIMessage.apiWithToken[LoadBoardAPIMessage,Snapshot],
    RegisteredAPIMessage.apiWithToken[SaveBoardAPIMessage,Snapshot]
  )
