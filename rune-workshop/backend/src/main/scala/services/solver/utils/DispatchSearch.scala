package services.solver.utils

import services.runes.objects.*
import services.runes.utils.DispatchRules
import services.solver.objects.DispatchAssessment

private[solver] object DispatchSearch:
  def assess(spec: DispatchSpec): DispatchAssessment =
    if !DispatchRules.validSpec(spec) then DispatchAssessment(0)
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
                DispatchRules.evaluate(spec, plan).toOption
              }
            }
          }
        }
      }
      val maximum = candidates.iterator.map { result =>
        Vector(result.hospital >= spec.hospital, result.pump >= spec.pump, result.bridge >= spec.bridge).count(identity)
      }.maxOption.getOrElse(0)
      DispatchAssessment(maximum)
