package services.system

import cats.effect.{IO, IOApp, Resource}
import com.comcast.ip4s.*
import java.net.http.HttpClient
import java.time.Duration
import org.http4s.ember.server.EmberServerBuilder
import services.campaign.routes.CampaignRoutes
import services.campaign.tables.CityTableInitializer
import services.campaign.utils.CampaignOperations
import services.runes.routes.RuneRoutes
import services.solver.routes.SolverRoutes
import services.system.api.{APIMessageRouter, Endpoint, LocalMessageClient}
import services.system.database.CityDatabase

object CityServers:
  def server(port: Port, endpoints: Vector[Endpoint]) =
    EmberServerBuilder.default[IO]
      .withHost(host"127.0.0.1").withPort(port)
      .withHttpApp(APIMessageRouter.routes(endpoints).orNotFound).build

  def workshop = server(port"8198", RuneRoutes.apiMessages)
  def solver = server(port"8196", SolverRoutes.apiMessages)

  def campaign = Resource.eval(CityDatabase.fromEnv).flatMap { database =>
    Resource.eval(database.connection.use(CityTableInitializer.initialize)).flatMap { _ =>
      Resource.fromAutoCloseable(IO.delay(HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build())).flatMap { client =>
        val operations = CampaignOperations(database, LocalMessageClient(client, 8198), LocalMessageClient(client, 8196), LocalMessageClient(client, 8200))
        server(port"8197", CampaignRoutes.apiMessages(operations))
      }
    }
  }

object CityMain extends IOApp.Simple:
  def run: IO[Unit] =
    CityServers.workshop.flatMap(_ => CityServers.solver).flatMap(_ => CityServers.campaign)
      .use(_ => IO.println("寒潮战役 8197 · 工坊 8198 · 求解 8196") *> IO.never)

object CampaignMain extends IOApp.Simple:
  def run: IO[Unit] = CityServers.campaign.use(_ => IO.never)

object WorkshopMain extends IOApp.Simple:
  def run: IO[Unit] = CityServers.workshop.use(_ => IO.never)

object SolverMain extends IOApp.Simple:
  def run: IO[Unit] = CityServers.solver.use(_ => IO.never)
