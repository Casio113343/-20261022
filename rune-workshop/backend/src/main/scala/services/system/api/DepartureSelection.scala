package services.system.api

import io.circe.Codec

final case class DepartureSelection(profileId: Option[String], perk: Option[String]) derives Codec.AsObject

final case class PerkCheck(profileId: String, mode: String, perk: String) derives Codec.AsObject

final case class PerkDecision(allowed: Boolean) derives Codec.AsObject

object DepartureSelection:
  def authorize(
    selection: DepartureSelection,
    mode: String,
    career: LocalMessageClient
  ): cats.effect.IO[Either[String, Option[String]]] =
    (selection.profileId, selection.perk) match
      case (_, None) => cats.effect.IO.pure(Right(None))
      case (Some(id), Some(perk)) =>
        career.post[PerkCheck, PerkDecision]("checkperk", PerkCheck(id, mode, perk)).attempt.map {
          case Right(decision) if decision.allowed => Right(Some(perk))
          case Right(_) => Left("这项出发装备尚未解锁。")
          case Left(_) => Left("成长档案暂不可用，可以选择标准装备出发。")
        }
      case _ => cats.effect.IO.pure(Left("选择专精装备需要成长档案。"))
