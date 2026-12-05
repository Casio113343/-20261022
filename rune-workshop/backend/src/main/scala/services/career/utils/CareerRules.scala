package services.career.utils

import services.career.objects.*
import services.career.objects.CareerMode.*

private[career] object CareerRules:
  def view(id: String, records: Vector[CareerRecord]): CareerView =
    val city = records.filter(_.mode == City).map(_.xp).sum
    val convoy = records.filter(_.mode == Convoy).map(_.xp).sum
    val total = city + convoy
    val level = 1 + total / 4
    val title =
      if total == 0 then "见习救援员"
      else if city == convoy then "全域救援员"
      else if city > convoy then "符文调度员"
      else "雪路领航员"
    val abilities = Vector(
      Option.when(city >= 2)("coal"),
      Option.when(city >= 5)("ward"),
      Option.when(convoy >= 2)("fuel"),
      Option.when(convoy >= 5)("lining")
    ).flatten
    CareerView(id, level, title, city, convoy, total, abilities, records)

  def allows(profile: CareerView, mode: String, perk: String): Boolean =
    val matchesTrack = (mode, perk) match
      case ("city", "coal" | "ward") | ("convoy", "fuel" | "lining") => true
      case _ => false
    matchesTrack && profile.unlocked.contains(perk)
