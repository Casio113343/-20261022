package services.campaign.utils

import cats.effect.IO
import java.util.UUID
import java.util.concurrent.ThreadLocalRandom
import services.campaign.objects.*
import services.campaign.tables.CityTable
import services.runes.objects.{DispatchRequest, DispatchResult, DispatchSpec}
import services.solver.objects.DispatchAssessment
import services.system.api.{DepartureSelection, LocalMessageClient}
import services.system.database.CityDatabase
import scala.util.Try

final case class CampaignOperations(database: CityDatabase, workshop: LocalMessageClient, solver: LocalMessageClient, career: LocalMessageClient):
  private def load(id: String): IO[Option[(UUID, CityState)]] =
    Try(UUID.fromString(id)).toOption.filter(_.toString == id) match
      case None => IO.pure(None)
      case Some(key) => database.connection.use(CityTable.load(_, key)).map(_.map(key -> _))

  def create(pressure: Boolean, selection: DepartureSelection): IO[CityReply] =
    DepartureSelection.authorize(selection, "city", career).flatMap {
      case Left(error) => IO.pure(CityReply(None, Some(error)))
      case Right(perk) =>
        IO.delay((UUID.randomUUID(), ThreadLocalRandom.current().nextLong())).flatMap { case (key, entropy) =>
          val generated = CityRules.generate(pressure, entropy)
          val initial = perk match
            case Some("coal") => generated.copy(fuel = generated.fuel + 1)
            case Some("ward") => generated.copy(wardReserve = generated.wardReserve + 1)
            case _ => generated
          database.connection.use(CityTable.insert(_, key, initial))
            .as(CityReply(Some(CityRules.view(key.toString, initial)), None))
        }
    }

  def open(id: String): IO[CityReply] = load(id).map {
    case Some((key, state)) => CityReply(Some(CityRules.view(key.toString, state)), None)
    case None => CityReply(None, Some("找不到这份战役存档。"))
  }

  def advice(id: String): IO[AdviceReply] = load(id).flatMap { saved =>
    saved.flatMap(entry => CityRules.day(entry._2)) match
      case None => IO.pure(AdviceReply(None, Some("当前没有待部署的回合。")))
      case Some(day) =>
        solver.post[DispatchSpec, DispatchAssessment]("suggestdispatch", day.spec).attempt.map {
          case Right(assessment) => AdviceReply(Some(assessment), None)
          case Left(_) => AdviceReply(None, Some("供能分析暂不可用，请稍后再试。"))
        }
  }

  def turn(input: TurnInput, deploy: Boolean): IO[TurnReply] =
    load(input.id).flatMap {
      case None => IO.pure(TurnReply(None, None, Some("找不到这份战役存档。")))
      case Some((key, current)) =>
        val view = CityRules.view(key.toString, current)
        if current.version != input.version then IO.pure(TurnReply(Some(view), None, Some("回合已变化，请用最新态势重新试算。")))
        else CityRules.day(current) match
          case None => IO.pure(TurnReply(Some(view), None, Some("战役已经结束。")))
          case Some(day) =>
            workshop.post[DispatchRequest, DispatchResult]("evaluatedispatch", DispatchRequest(day.spec, input.plan)).attempt.flatMap {
              case Left(_) => IO.pure(TurnReply(Some(view), None, Some("工坊服务暂不可用，请稍后重试。")))
              case Right(result) => result.reading match
                case None => IO.pure(TurnReply(Some(view), None, result.error.orElse(Some("线路方案无效。"))))
                case Some(reading) =>
                  val updated = CityRules.settle(current, day, input.plan, reading)
                  if !deploy then IO.pure(TurnReply(Some(view), updated.history.lastOption, None))
                  else database.connection.use(CityTable.advance(_, key, current.version, updated)).flatMap {
                    case true => IO.pure(TurnReply(Some(CityRules.view(key.toString, updated)), updated.history.lastOption, None))
                    case false => open(input.id).map(reply => TurnReply(reply.city, None, Some("本回合已在其他窗口部署。")))
                  }
            }
    }
