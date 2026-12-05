package services.convoy.utils

import cats.effect.{IO, Resource}
import java.sql.Connection
import java.util.UUID
import java.util.concurrent.ThreadLocalRandom
import scala.util.Try
import services.convoy.objects.*
import services.convoy.tables.ConvoyTable
import services.system.api.{DepartureSelection, LocalMessageClient}

final case class ConvoyOperations(connection: Resource[IO, Connection], career: LocalMessageClient):
  private def saved(id: String): IO[Option[(UUID, ConvoyState)]] =
    Try(UUID.fromString(id)).toOption.filter(_.toString == id) match
      case None => IO.pure(None)
      case Some(key) => connection.use(ConvoyTable.load(_, key)).map(_.map(key -> _))

  def start(selection: DepartureSelection): IO[ConvoyReply] =
    DepartureSelection.authorize(selection, "convoy", career).flatMap {
      case Left(error) => IO.pure(ConvoyReply(None, Some(error)))
      case Right(perk) =>
        IO.delay((UUID.randomUUID(), ThreadLocalRandom.current().nextLong())).flatMap { case (key, entropy) =>
          val generated = ConvoyGenerator.generate(entropy)
          val state = perk match
            case Some("fuel") => generated.copy(fuel = generated.fuel + 1)
            case Some("lining") => generated.copy(heat = generated.heat + 1)
            case _ => generated
          connection.use(ConvoyTable.insert(_, key, state)).as(ConvoyReply(Some(ConvoyRules.view(key.toString, state)), None))
        }
    }

  def open(id: String): IO[ConvoyReply] = saved(id).map {
    case Some((key, state)) => ConvoyReply(Some(ConvoyRules.view(key.toString, state)), None)
    case None => ConvoyReply(None, Some("找不到护送存档。"))
  }

  def act(input: ConvoyRequest): IO[ConvoyReply] = saved(input.id).flatMap {
    case None => IO.pure(ConvoyReply(None, Some("找不到护送存档。")))
    case Some((key, state)) =>
      val view = ConvoyRules.view(key.toString, state)
      if state.version != input.version then IO.pure(ConvoyReply(Some(view), Some("已有新行动，已载入最新局面。")))
      else ConvoyRules.act(state, input.action) match
        case Left(error) => IO.pure(ConvoyReply(Some(view), Some(error)))
        case Right(updated) =>
          connection.use(ConvoyTable.advance(_, key, state.version, updated)).flatMap {
            case true => IO.pure(ConvoyReply(Some(ConvoyRules.view(key.toString, updated)), None))
            case false => open(input.id).map(_.copy(error = Some("已有新行动，已载入最新局面。")))
          }
  }
