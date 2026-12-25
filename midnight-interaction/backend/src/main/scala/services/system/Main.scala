package services.system

import cats.effect.{IO,IOApp}
import cats.syntax.all.*
import com.comcast.ip4s.*
import io.circe.syntax.*
import org.http4s.{HttpRoutes,MediaType}
import org.http4s.headers.`Content-Type`
import org.http4s.dsl.io.*
import org.http4s.ember.server.EmberServerBuilder
import org.http4s.server.middleware.EntityLimiter
import services.board.routes.BoardRoutes
import services.board.tables.Board.{BoardTable,BoardTableInitializer}
import services.system.api.APIMessageRouter
import java.nio.file.{Files,Path}

object Main extends IOApp.Simple:
  private val site = HttpRoutes.of[IO] {
    case GET -> Root =>
      IO.blocking(Files.readString(Path.of("../dist/零点证词-交互样机.html")))
        .flatMap(html => Ok(html).map(_.withContentType(`Content-Type`(MediaType.text.html,org.http4s.Charset.`UTF-8`))))
    case GET -> Root / "health" => Ok("ready")
  }

  def run: IO[Unit] =
    val routes = APIMessageRouter.routes(BoardRoutes.messages,
      (token,c) => BoardTable.resolve(c,token).map(_.asJson))
    DatabaseSession.withTransactionConnection(BoardTableInitializer.initialize) *>
      EmberServerBuilder.default[IO].withHost(host"127.0.0.1").withPort(port"8216")
        .withHttpApp(EntityLimiter.httpRoutes[IO](routes <+> site, 65536L).orNotFound)
        .build.use(_ => IO.println("http://127.0.0.1:8216") *> IO.never)
