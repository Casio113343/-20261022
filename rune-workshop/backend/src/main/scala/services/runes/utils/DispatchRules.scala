package services.runes.utils

import services.runes.objects.*

object DispatchRules:
  val batteryCapacity = 2
  val fuelBoost = 2

  def validSpec(spec: DispatchSpec): Boolean =
    spec.fire >= 0 && spec.fire <= 20 && spec.loss >= 0 && spec.loss <= 4 &&
      spec.battery >= 0 && spec.battery <= batteryCapacity && spec.fuel >= 0 && spec.fuel <= 3 &&
      Vector(spec.hospital, spec.pump, spec.bridge).forall(value => value > 0 && value <= 20)

  def evaluate(spec: DispatchSpec, plan: DispatchPlan): Either[String, DispatchReading] =
    if !validSpec(spec) then Left("回合能源条件无效。")
    else
      val fuelSpent = if plan.useFuel then 1 else 0
      val fire = spec.fire + fuelSpent * fuelBoost
      if fuelSpent > spec.fuel then Left("库存里没有可投入的煤晶。")
      else if plan.hospitalFire < 0 || plan.hospitalFire > fire then Left("送给医院的火能超出炉芯供给。")
      else if plan.batteryChange < -spec.battery || plan.batteryChange > batteryCapacity - spec.battery then
        Left("蓄能符文的存取量超出容量。")
      else
        val converted = math.max(0, fire - plan.hospitalFire - spec.loss)
        val available = converted - plan.batteryChange
        if plan.pumpCold < 0 || plan.pumpCold > available then Left("冷却泵分到的寒能超出转化与储备可供量。")
        else Right(DispatchReading(plan.hospitalFire, plan.pumpCold, available - plan.pumpCold, converted,
          spec.battery + plan.batteryChange, fuelSpent))
