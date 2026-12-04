package services.solver.utils

import services.runes.objects.*
import services.runes.utils.DispatchRules
import services.solver.objects.DispatchOption

private[solver] object DispatchSearch:
  def solve(spec: DispatchSpec): Vector[DispatchOption] =
    if !DispatchRules.validSpec(spec) then Vector.empty
    else
      val fuelChoices = if spec.fuel > 0 then Vector(false, true) else Vector(false)
      val candidates = fuelChoices.flatMap { useFuel =>
        val fire = spec.fire + (if useFuel then DispatchRules.fuelBoost else 0)
        DispatchRules.modes(spec).flatMap { mode =>
          (0 to fire).toVector.flatMap { hospital =>
            (-spec.battery to (DispatchRules.batteryCapacity - spec.battery)).toVector.flatMap { delta =>
              val base = DispatchPlan(hospital, 0, delta, useFuel, mode)
              val cold = DispatchRules.coldOutput(spec, base, fire - hospital) - delta
              (0 to cold).toVector.flatMap { pump =>
                val plan = base.copy(pumpCold = pump)
                DispatchRules.evaluate(spec, plan).toOption.map(plan -> _)
              }
            }
          }
        }
      }
      def targets(result: DispatchReading): Vector[Boolean] =
        Vector(result.hospital >= spec.hospital, result.pump >= spec.pump, result.bridge >= spec.bridge)
      val priorities = Vector(
        "维持全城" -> Vector(5, 4, 3),
        "优先医院" -> Vector(12, 3, 2),
        "保住补给与冷却" -> Vector(2, 7, 7)
      )
      priorities.flatMap { case (label, weights) =>
        candidates.maxByOption { case (_, result) =>
          val met = targets(result)
          val score = met.zip(weights).collect { case (true, value) => value }.sum
          (score, -result.fuelSpent, -result.wear.getOrElse(0), result.battery,
            math.min(result.hospital, spec.hospital) + math.min(result.pump, spec.pump) + math.min(result.bridge, spec.bridge))
        }.map { case (plan, reading) => DispatchOption(label, plan, reading) }
      }.distinctBy(_.plan)
