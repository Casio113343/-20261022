package services.convoy.utils

import services.convoy.objects.*
import services.convoy.objects.ActionKind.*
import services.convoy.objects.Terrain.*

private[convoy] object ConvoyRules:
  val deadline = 12
  private val start = Position(0, 2)
  private val hospital = Position(5, 2)
  private val weatherFronts = Set(3, 6, 9, 12)
  private val terrain = Vector(
    Vector(Snow, Camp, Road, Ice, Road, Snow),
    Vector(Snow, Road, Road, Blocked, Road, Road),
    Vector(Start, Road, Road, Blocked, Road, Hospital),
    Vector(Snow, Road, Depot, Ice, Camp, Road),
    Vector(Snow, Road, Road, Road, Road, Snow)
  )

  private def tile(position: Position): Option[Terrain] =
    terrain.lift(position.y).flatMap(_.lift(position.x))

  private val map = terrain.zipWithIndex.flatMap { case (row, y) =>
    row.zipWithIndex.map { case (field, x) => Position(x, y) -> field }
  }

  def initial(fragileNorth: Boolean): ConvoyState =
    val fragile = if fragileNorth then Position(3, 0) else Position(3, 3)
    ConvoyState(start, 0, 8, 4, 3, 3, Vector(fragile), Vector.empty, Vector.empty,
      Vector("三箱药品已装车。至少把两箱完好送至曙灯医院。"))

  private def stage(state: ConvoyState): String =
    if state.cargo < 2 || state.hull <= 0 then "lost"
    else if state.position == hospital then "delivered"
    else if state.version >= deadline then "lost"
    else "travel"

  def view(id: String, state: ConvoyState): ConvoyView =
    val next = state.version + 1
    val weather = if stage(state) != "travel" then "行程结束"
      else if weatherFronts(next) then "本回合暴雪"
      else if weatherFronts(next + 1) then "下回合暴雪"
      else "暂无暴雪"
    val publicMap = map.map { case (position, field) =>
      val ice = Option.when(field == Ice && state.observed.contains(position))(
        if state.fragileIce.contains(position) then "fragile" else "sound"
      )
      TileView(position, field.code, ice, state.serviced.contains(position))
    }
    ConvoyView(id, state.position, state.version, state.fuel, state.heat, state.hull,
      state.cargo, stage(state), weather, deadline, publicMap, state.log)

  def act(state: ConvoyState, action: ConvoyAction): Either[String, ConvoyState] =
    if stage(state) != "travel" then Left("护送任务已结算。")
    else
      val effect = (action.kind, action.target) match
        case (Move, Some(target)) => move(state, target)
        case (Scout, Some(target)) => scout(state, target)
        case (Resupply, None) => supply(state, Depot, "已从中继站领取 3 点燃料。")(_.copy(fuel = state.fuel + 3))
        case (Shelter, None) => supply(state, Camp, "已在避风营补充 3 点热量。")(_.copy(heat = math.min(6, state.heat + 3)))
        case _ => Left("操作的目标不完整。")
      effect.map { case (next, message) =>
        val version = state.version + 1
        val storm = weatherFronts(version) && !tile(next.position).exists(_.sheltered)
        val thaw = if storm then math.max(0, next.heat - 2) else next.heat
        val frost = storm && next.heat < 2
        val weatherLog = if frost then Vector("暴雪中保温不足，1 箱药品失效。")
          else if storm then Vector("暴雪消耗 2 点热量。")
          else if weatherFronts(version) then Vector("在遮蔽点度过暴雪。")
          else Vector.empty
        val updated = next.copy(version = version, heat = thaw,
          cargo = next.cargo - (if frost then 1 else 0), log = state.log ++ Vector(message) ++ weatherLog)
        stage(updated) match
          case "delivered" => updated.copy(log = updated.log :+ "药品抵达曙灯医院，护送成功。")
          case "lost" => updated.copy(log = updated.log :+ "超过时限，或无法交付足够的完好药品。")
          case _ => updated
      }

  private def move(state: ConvoyState, target: Position): Either[String, (ConvoyState, String)] =
    if !state.position.adjacent(target) then Left("车队每回合只能前往相邻一格。")
    else tile(target) match
      case None | Some(Blocked) => Left("该路段无法通行。")
      case Some(field) if state.fuel < field.fuelCost => Left("燃料不足以走完这段路。")
      case Some(field) =>
        val cracking = field == Ice && state.fragileIce.contains(target)
        val firstIceVisit = field == Ice && !state.observed.contains(target)
        val next = state.copy(position = target, fuel = state.fuel - field.fuelCost,
          hull = state.hull - (if cracking then 2 else 0), cargo = state.cargo - (if cracking then 1 else 0),
          observed = if firstIceVisit then state.observed :+ target else state.observed)
        val message = if cracking then "车辆压裂薄冰，车体受损 2 点，损失 1 箱药品。"
          else s"车队移动至 ${target.x + 1},${target.y + 1}，消耗 ${field.fuelCost} 点燃料。"
        Right(next -> message)

  private def scout(state: ConvoyState, target: Position): Either[String, (ConvoyState, String)] =
    if !state.position.adjacent(target) || !tile(target).contains(Ice) then Left("只能勘测相邻冰面。")
    else if state.observed.contains(target) then Left("这处冰面已有勘测结果。")
    else
      val result = if state.fragileIce.contains(target) then "薄冰，承载不足" else "厚冰，能够承载车队"
      Right(state.copy(observed = state.observed :+ target) -> s"勘测 ${target.x + 1},${target.y + 1}：$result。")

  private def supply(state: ConvoyState, site: Terrain, message: String)(update: ConvoyState => ConvoyState)
      : Either[String, (ConvoyState, String)] =
    if !tile(state.position).contains(site) then Left("车队须停在对应的补给地点。")
    else if state.serviced.contains(state.position) then Left("此处的补给已领取。")
    else Right(update(state).copy(serviced = state.serviced :+ state.position) -> message)
