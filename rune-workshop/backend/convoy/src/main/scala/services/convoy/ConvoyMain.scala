package services.convoy

import cats.effect.{IO, IOApp, Resource}
import com.comcast.ip4s.*
import java.sql.DriverManager
import org.http4s.ember.server.EmberServerBuilder
import services.convoy.routes.ConvoyRoutes
import services.convoy.tables.ConvoyTableInitializer
import services.convoy.utils.ConvoyOperations
import services.system.api.APIMessageRouter

object ConvoyMain extends IOApp.Simple:
  def server = Resource.eval(IO.delay(sys.env)).flatMap { env =>
    val url = env.getOrElse("CONVOY_DB_URL", "jdbc:postgresql://127.0.0.1:5432/runecity")
    val username = env.getOrElse("CONVOY_DB_USER", "city")
    val password = env.getOrElse("CONVOY_DB_PASSWORD", "")
    val connection = Resource.fromAutoCloseable(IO.blocking(DriverManager.getConnection(url, username, password)))
    Resource.eval(connection.use(ConvoyTableInitializer.initialize)).flatMap { _ =>
      EmberServerBuilder.default[IO].withHost(host"127.0.0.1").withPort(port"8199")
        .withHttpApp(APIMessageRouter.routes(ConvoyRoutes.apiMessages(ConvoyOperations(connection))).orNotFound).build
    }
  }

  def run: IO[Unit] = server.use(_ => IO.println("霜河护送 8199") *> IO.never)
