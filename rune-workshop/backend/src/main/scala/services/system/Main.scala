package services.system

import cats.effect.{IO, IOApp}
import com.comcast.ip4s.*
import org.http4s.ember.server.EmberServerBuilder
import services.runes.routes.RuneRoutes
import services.system.api.APIMessageRouter

object Main extends IOApp.Simple:
  def run: IO[Unit] =
    EmberServerBuilder.default[IO]
      .withHost(host"127.0.0.1")
      .withPort(port"8098")
      .withHttpApp(APIMessageRouter.routes(RuneRoutes.apiMessages).orNotFound)
      .build.use(_ => IO.println("符文工坊 API: http://127.0.0.1:8098") *> IO.never)
