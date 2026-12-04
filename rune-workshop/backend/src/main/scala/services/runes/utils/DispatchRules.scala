package services.runes.utils

import services.runes.objects.*
import services.runes.objects.ConverterMode.*

object DispatchRules:
  val batteryCapacity = 2
  val fuelBoost = 2
  val maximumWear = 4

  def modes(spec: DispatchSpec): Vector[Option[ConverterMode]] =
    val overdrive = Option.when(spec.wear.exists(_ <= maximumWear - 2))(Some(Overdrive))
    val service = Option.when(spec.wear.exists(_ > 0) && spec.fuel > 0)(Some(Service))
    Vector(None) ++ overdrive ++ service

  def fuelCost(plan: DispatchPlan): Int =
    (if plan.useFuel then 1 else 0) + (if plan.converter.contains(Service) then 1 else 0)

  def coldOutput(spec: DispatchSpec, plan: DispatchPlan, converterInput: Int): Int =
    val wearAtConversion = spec.wear.map(wear => if plan.converter.contains(Service) then math.max(0, wear - 2) else wear)
    val wornLoss = if wearAtConversion.contains(maximumWear) then 1 else 0
    val extra = if plan.converter.contains(Overdrive) then 2 else 0
    math.max(0, converterInput - spec.loss - wornLoss + extra)

  private def updatedWear(spec: DispatchSpec, plan: DispatchPlan): Option[Int] =
    spec.wear.map { wear =>
      plan.converter match
        case Some(Overdrive) => wear + 2
        case Some(Service) => math.max(0, wear - 2)
        case None => wear
    }

  def validSpec(spec: DispatchSpec): Boolean =
    spec.fire >= 0 && spec.fire <= 20 && spec.loss >= 0 && spec.loss <= 4 &&
      spec.battery >= 0 && spec.battery <= batteryCapacity && spec.fuel >= 0 && spec.fuel <= 3 &&
      spec.wear.forall(wear => wear >= 0 && wear <= maximumWear) &&
      Vector(spec.hospital, spec.pump, spec.bridge).forall(value => value > 0 && value <= 20)

  def evaluate(spec: DispatchSpec, plan: DispatchPlan): Either[String, DispatchReading] =
    if !validSpec(spec) then Left("回合能源条件无效。")
    else
      val fuelSpent = fuelCost(plan)
      val fire = spec.fire + (if plan.useFuel then fuelBoost else 0)
      val converterInput = fire - plan.hospitalFire
      if fuelSpent > spec.fuel then Left("煤晶不足，炉芯加料和转化器检修各消耗 1 枚。")
      else if !modes(spec).contains(plan.converter) then Left("当前转化器状态不允许这个操作。")
      else if plan.hospitalFire < 0 || plan.hospitalFire > fire then Left("送给医院的火能超出炉芯供给。")
      else if plan.converter.contains(Overdrive) && converterInput < 2 then Left("增压转化至少需要 2 点火能。")
      else if plan.batteryChange < -spec.battery || plan.batteryChange > batteryCapacity - spec.battery then
        Left("蓄能符文的存取量超出容量。")
      else
        val converted = coldOutput(spec, plan, converterInput)
        val available = converted - plan.batteryChange
        if plan.pumpCold < 0 || plan.pumpCold > available then Left("冷却泵分到的寒能超出转化与储备可供量。")
        else Right(DispatchReading(plan.hospitalFire, plan.pumpCold, available - plan.pumpCold, converted,
          spec.battery + plan.batteryChange, fuelSpent, updatedWear(spec, plan)))
