package services.campaign.utils

import services.campaign.objects.*
import services.runes.objects.*

private[campaign] object CityRules:
  private val weather = Vector(
    CityWeather("初霜", "余裕最大的一天，早做储备会改变之后的选项。", 7, 0, 3, 1, 1),
    CityWeather("河面结冰", "水务区提高负荷。供给桥梁可在今日结算时收到煤晶。", 7, 0, 3, 2, 1),
    CityWeather("第一波寒潮", "转化符文损耗 1 点，医院和桥梁同时加急。", 6, 1, 4, 1, 2),
    CityWeather("短暂回暖", "冷却泵负荷依然很高。桥上的第二批煤晶今天到货。", 7, 0, 3, 2, 1),
    CityWeather("炉心结霜", "转化再次损耗 1 点，提前留下的储备将派上用场。", 6, 1, 4, 2, 1),
    CityWeather("最后一夜", "三座设施必须在今晚同时获得足够的能源。", 7, 0, 4, 1, 2)
  )

  val initial: CityState = CityState(0, 3, 2, 0, 1, true, true, true, Vector.empty)
  val pressureInitial: CityState = initial.copy(wardReserve = 1, wear = Some(0))

  private val pressureWeather = Vector(
    CityWeather("前线封冻", "将在 8 天内迎战两道寒锋。今天是第一个储能窗口。", 7, 0, 3, 2, 1),
    CityWeather("第一道寒锋", "供能已有缺口。货运桥今天若能开启，会送来一枚煤晶。", 6, 1, 4, 1, 2),
    CityWeather("救护增援", "医院和冷却站同时提高负荷，考虑释放之前的库存。", 6, 1, 4, 2, 2),
    CityWeather("检修窗口", "寒气暂退。保住货运桥可收补给，也可趁今天消耗煤晶检修。", 7, 0, 3, 2, 2),
    CityWeather("炉栅断裂", "炉芯只剩 5 点基础火能，增压与加料可能需要一起使用。", 5, 1, 4, 2, 2),
    CityWeather("末班补给", "今天是最后一批煤晶。决定要用谁的库存争取过桥资格。", 7, 1, 4, 1, 2),
    CityWeather("决战 · 上夜", "从今天起需要连续两天让三座设施全部达标。", 8, 1, 4, 2, 2),
    CityWeather("决战 · 下夜", "完成连续两天的供能，才能避免城区撤离。", 7, 1, 4, 2, 2)
  )

  def generate(pressure: Boolean, entropy: Long): CityState =
    val base = if pressure then pressureWeather else weather
    val campaign = base.zipWithIndex.map { case (day, index) =>
      val roll = ((entropy >>> (index * 7)) & 127L).toInt
      val flare = (roll >> 1) & 1
      val drift = (roll >> 2) & 1
      val transfer = (roll >> 3) % 3 match
        case 1 if day.bridge > 1 => 1
        case 2 if day.pump > 1 => -1
        case _ => 0
      val hospital = day.hospital - (roll & 1)
      val fire = day.fire + flare + drift
      val coldLoss = day.loss + drift
      val pump = day.pump + transfer
      val bridge = day.bridge - transfer
      val supply = Set(1, 3)(index) || (pressure && index == 5)
      val context = if supply then "今天桥梁通行可收到煤晶。"
        else if pressure && index >= 6 then "最后两天须连续三座设施达标。"
        else if !pressure && index == base.length - 1 then "今晚三座设施须同时达标。"
        else ""
      val conditions = s"基础火能 $fire，转化损耗 $coldLoss。医院需 $hospital 火能，冷却站和货运桥分别需 $pump、$bridge 寒能。"
      val name = if drift == 1 then s"${day.name} · 飞雪" else day.name
      CityWeather(name, conditions + context, fire, coldLoss, hospital, pump, bridge)
    }
    (if pressure then pressureInitial else initial).copy(scenario = Some(campaign))

  private def schedule(state: CityState): Vector[CityWeather] =
    state.scenario.getOrElse(if state.wear.isDefined then pressureWeather else weather)

  private def fullySupplied(record: TurnRecord): Boolean =
    record.reading.hospital >= record.day.spec.hospital &&
      record.reading.pump >= record.day.spec.pump && record.reading.bridge >= record.day.spec.bridge

  def stage(state: CityState): CityStage =
    if state.integrity <= 0 then CityStage.Lost
    else if state.version < schedule(state).size then CityStage.Planning
    else if state.wear.isDefined then
      if state.history.takeRight(2).count(fullySupplied) == 2 then CityStage.Saved else CityStage.Evacuated
    else if state.pumpOnline && state.bridgeOnline && state.hospitalOnline then CityStage.Saved
    else CityStage.Evacuated

  def day(state: CityState): Option[ColdDay] =
    Option.when(stage(state) == CityStage.Planning)(()).flatMap { _ =>
      schedule(state).lift(state.version).map { entry =>
        val fire = entry.fire - (if state.pumpOnline then 0 else 1)
        ColdDay(state.version + 1, entry.name, entry.event,
          DispatchSpec(fire, entry.loss, state.battery, state.fuel, entry.hospital, entry.pump, entry.bridge, state.wear))
      }
    }

  def view(id: String, state: CityState): CityView =
    CityView(id, stage(state).code, schedule(state).size, day(state), state.copy(scenario = None))

  def settle(state: CityState, day: ColdDay, plan: DispatchPlan, reading: DispatchReading): CityState =
    val hospital = reading.hospital >= day.spec.hospital
    val pump = reading.pump >= day.spec.pump
    val bridge = reading.bridge >= day.spec.bridge
    val reserveUsed = !hospital && state.wardReserve > 0
    val damage = if hospital || reserveUsed then 0 else 1
    val supplyDay = Set(2, 4)(day.number) || (state.wear.isDefined && day.number == 6)
    val delivery = if supplyDay && bridge then 1 else 0
    val hospitalNotice =
      if hospital then "医院供热达标。"
      else if reserveUsed then "医院供热不足，消耗 1 份应急储备。"
      else "医院储备耗尽，城市韧性降低 1。"
    val pumpNotice = if pump then "冷却泵正常，下一天炉芯可满负荷工作。" else "冷却泵停机，下一天炉芯少 1 点火能。"
    val bridgeNotice = if bridge then
      if delivery == 1 then "桥梁通行，煤晶补给已入库。" else "桥梁通行。"
    else if supplyDay then "桥梁封闭，今天的煤晶补给取消。"
    else "桥梁封闭。"
    val maintenance = plan.converter.toVector.flatMap {
      case ConverterMode.Overdrive => reading.wear.toVector.map(value => s"增压产出额外 2 寒能，结算后磨损 $value / 4。")
      case ConverterMode.Service => reading.wear.toVector.map(value => s"消耗 1 枚煤晶完成检修，结算后磨损 $value / 4。")
    }
    state.copy(version = state.version + 1, integrity = state.integrity - damage,
      wardReserve = state.wardReserve - (if reserveUsed then 1 else 0),
      battery = reading.battery, fuel = math.min(3, state.fuel - reading.fuelSpent + delivery),
      pumpOnline = pump, bridgeOnline = bridge, hospitalOnline = hospital,
      wear = reading.wear,
      history = state.history :+ TurnRecord(day, plan, reading, Vector(hospitalNotice, pumpNotice, bridgeNotice) ++ maintenance))
