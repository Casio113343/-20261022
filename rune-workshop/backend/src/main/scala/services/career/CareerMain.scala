package services.career

import cats.effect.{IO, IOApp, Resource}
import com.comcast.ip4s.*
import java.net.http.HttpClient
import java.sql.DriverManager
import java.time.Duration
import org.http4s.ember.server.EmberServerBuilder
import services.career.routes.CareerRoutes
import services.career.tables.{CareerRecordTableInitializer, CareerTableInitializer}
import services.career.utils.CareerOperations
import services.system.api.{APIMessageRouter, LocalMessageClient}

object CareerMain extends IOApp.Simple:
  def run: IO[Unit] = IO.delay(sys.env).flatMap { env =>
    val url = env.getOrElse("CAREER_DB_URL", "jdbc:postgresql://127.0.0.1:5432/runecity")
    val user = env.getOrElse("CAREER_DB_USER", "city")
    val password = env.getOrElse("CAREER_DB_PASSWORD", "")
    val connection = Resource.fromAutoCloseable(IO.blocking(DriverManager.getConnection(url, user, password)))
    val init = connection.use(db => CareerTableInitializer.initialize(db) *> CareerRecordTableInitializer.initialize(db))
    init *> Resource.fromAutoCloseable(IO.delay(HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build())).use { client =>
      val operations = CareerOperations(connection, LocalMessageClient(client, 8197), LocalMessageClient(client, 8199))
      EmberServerBuilder.default[IO].withHost(host"127.0.0.1").withPort(port"8200")
        .withHttpApp(APIMessageRouter.routes(CareerRoutes.apiMessages(operations)).orNotFound).build
        .use(_ => IO.println("成长档案 8200") *> IO.never)
    }
  }
