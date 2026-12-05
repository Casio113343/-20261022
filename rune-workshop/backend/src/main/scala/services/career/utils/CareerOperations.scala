package services.career.utils

import cats.effect.{IO, Resource}
import io.circe.{Codec, Json}
import java.sql.Connection
import java.util.UUID
import scala.util.Try
import services.career.objects.*
import services.career.objects.CareerMode.*
import services.career.tables.{CareerRecordTable, CareerTable}
import services.system.api.{LocalMessageClient, PerkCheck, PerkDecision}

final case class CareerOperations(connection: Resource[IO, Connection], city: LocalMessageClient, convoy: LocalMessageClient):
  private final case class ById(id: String) derives Codec.AsObject

  private def key(id: String): Option[UUID] =
    Try(UUID.fromString(id)).toOption.filter(_.toString == id)

  private def load(id: UUID): IO[Option[CareerView]] =
    connection.use { db =>
      CareerTable.exists(db, id).flatMap {
        case false => IO.pure(None)
        case true => CareerRecordTable.list(db, id).map(records => Some(CareerRules.view(id.toString, records)))
      }
    }

  def start: IO[CareerReply] = IO.delay(UUID.randomUUID()).flatMap { id =>
    connection.use(CareerTable.insert(_, id)).as(CareerReply(Some(CareerRules.view(id.toString, Vector.empty)), None))
  }

  def open(id: String): IO[CareerReply] =
    key(id).fold(IO.pure(Option.empty[CareerView]))(load).map {
      case Some(profile) => CareerReply(Some(profile), None)
      case None => CareerReply(None, Some("找不到成长档案。"))
    }

  def check(input: PerkCheck): IO[PerkDecision] =
    open(input.profileId).map(reply => PerkDecision(reply.profile.exists(CareerRules.allows(_, input.mode, input.perk))))

  def register(input: RegisterOutcome): IO[CareerReply] =
    (key(input.profileId), key(input.runId)) match
      case (Some(profileId), Some(runId)) =>
        load(profileId).flatMap {
          case None => IO.pure(CareerReply(None, Some("找不到成长档案。")))
          case Some(profile) =>
            verified(input).attempt.flatMap {
              case Left(_) => IO.pure(CareerReply(Some(profile), Some("暂时无法核验战果，请稍后重试。")))
              case Right(None) => IO.pure(CareerReply(Some(profile), Some("该任务尚未取得胜利。")))
              case Right(Some(record)) =>
                connection.use(CareerRecordTable.insert(_, profileId, runId, record)).flatMap { added =>
                  load(profileId).map(updated => CareerReply(updated,
                    Some(if added then s"已登记战果，获得 ${record.xp} 点经验。" else "这局战果已登记过。"), Some(added)))
                }
            }
        }
      case _ => IO.pure(CareerReply(None, Some("档案或战果编号无效。")))

  private def verified(input: RegisterOutcome): IO[Option[CareerRecord]] =
    input.mode match
      case City => city.post[ById, Json]("opencity", ById(input.runId)).map { response =>
        val run = response.hcursor.downField("city")
        Option.when(run.get[String]("stage").contains("saved")) {
          if run.get[Int]("maximumDay").contains(8) then CareerRecord(City, "守住高压寒潮", 3)
          else CareerRecord(City, "守住寒潮之城", 2)
        }
      }
      case Convoy => convoy.post[ById, Json]("openconvoy", ById(input.runId)).map { response =>
        val run = response.hcursor.downField("convoy")
        Option.when(run.get[String]("stage").contains("delivered")) {
          if run.get[Int]("cargo").contains(3) then CareerRecord(Convoy, "药品满载送达", 3)
          else CareerRecord(Convoy, "完成霜河护送", 2)
        }
      }
