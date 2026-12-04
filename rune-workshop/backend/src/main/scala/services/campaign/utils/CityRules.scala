package services.campaign.utils

import services.campaign.objects.*
import services.runes.objects.*

private[campaign] object CityRules:
  private final case class Weather(name: String, event: String, fire: Int, loss: Int, hospital: Int, pump: Int, bridge: Int)

  private val weather = Vector(
    Weather("初霜", "余裕最大的一天，早做储备会改变之后的选项。", 7, 0, 3, 1, 1),
    Weather("河面结冰", "水务区提高负荷。供给桥梁可在今日结算时收到煤晶。", 7, 0, 3, 2, 1),
    Weather("第一波寒潮", "转化符文损耗 1 点，医院和桥梁同时加急。", 6, 1, 4, 1, 2),
    Weather("短暂回暖", "冷却泵负荷依然很高。桥上的第二批煤晶今天到货。", 7, 0, 3, 2, 1),
    Weather("炉心结霜", "转化再次损耗 1 点，提前留下的储备将派上用场。", 6, 1, 4, 2, 1),
    Weather("最后一夜", "三座设施必须在今晚同时获得足够的能源。", 7, 0, 4, 1, 2)
  )

  val initial: CityState = CityState(0, 3, 2, 0, 1, true, true, true, Vector.empty)

  def stage(state: CityState): CityStage =
    if state.integrity <= 0 then CityStage.Lost
    else if state.version < weather.size then CityStage.Planning
    else if state.pumpOnline && state.bridgeOnline && state.hospitalOnline then CityStage.Saved
    else CityStage.Evacuated

  def day(state: CityState): Option[ColdDay] =
    Option.when(stage(state) == CityStage.Planning)(()).flatMap { _ =>
      weather.lift(state.version).map { entry =>
        val fire = entry.fire - (if state.pumpOnline then 0 else 1)
        ColdDay(state.version + 1, entry.name, entry.event,
          DispatchSpec(fire, entry.loss, state.battery, state.fuel, entry.hospital, entry.pump, entry.bridge))
      }
    }

  def view(id: String, state: CityState): CityView =
    CityView(id, stage(state).code, weather.size, day(state), state)

  def settle(state: CityState, day: ColdDay, plan: DispatchPlan, reading: DispatchReading): CityState =
    val hospital = reading.hospital >= day.spec.hospital
    val pump = reading.pump >= day.spec.pump
    val bridge = reading.bridge >= day.spec.bridge
    val reserveUsed = !hospital && state.wardReserve > 0
    val damage = if hospital || reserveUsed then 0 else 1
    val delivery = if Set(2, 4)(day.number) && bridge then 1 else 0
    val hospitalNotice =
      if hospital then "医院供热达标。"
      else if reserveUsed then "医院供热不足，消耗 1 份应急储备。"
      else "医院储备耗尽，城市韧性降低 1。"
    val pumpNotice = if pump then "冷却泵正常，下一天炉芯可满负荷工作。" else "冷却泵停机，下一天炉芯少 1 点火能。"
    val bridgeNotice = if bridge then
      if delivery == 1 then "桥梁通行，煤晶补给已入库。" else "桥梁通行。"
    else if Set(2, 4)(day.number) then "桥梁封闭，今天的煤晶补给取消。"
    else "桥梁封闭。"
    state.copy(version = state.version + 1, integrity = state.integrity - damage,
      wardReserve = state.wardReserve - (if reserveUsed then 1 else 0),
      battery = reading.battery, fuel = math.min(3, state.fuel - reading.fuelSpent + delivery),
      pumpOnline = pump, bridgeOnline = bridge, hospitalOnline = hospital,
      history = state.history :+ TurnRecord(day, plan, reading, Vector(hospitalNotice, pumpNotice, bridgeNotice)))
