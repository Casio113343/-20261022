package services.campaign

import munit.FunSuite
import services.campaign.objects.CityStage
import services.campaign.utils.CityRules
import services.runes.objects.*
import services.runes.utils.DispatchRules

final class CityRulesSuite extends FunSuite:
  test("generated normal and pressure schedules remain winnable and hide future turns") {
    import ConverterMode.*
    val normal = Vector((2, false, None), (0, false, None), (-2, false, None),
      (1, false, None), (0, true, None), (0, false, None))
    val pressure = Vector((1, false, None), (0, false, Some(Overdrive)), (-1, true, None),
      (0, false, Some(Service)), (0, true, Some(Overdrive)), (0, false, None),
      (1, false, Some(Overdrive)), (-1, true, None))
    val samples = Vector(0L, -1L) ++ (1 to 128).map(index => index.toLong * -7046029254386353131L)
    samples.foreach { entropy =>
      Vector(false -> normal, true -> pressure).foreach { case (hard, tactics) =>
        val start = CityRules.generate(hard, entropy)
        val opening = CityRules.view("test", start)
        assert(start.scenario.nonEmpty)
        assertEquals(opening.state.scenario, None)
        assertEquals(CityRules.view("test", CityRules.generate(hard, entropy)), opening)
        val finalState = tactics.foldLeft(start) { case (state, (delta, coal, operation)) =>
          val day = CityRules.day(state).getOrElse(fail("missing generated day"))
          val hospital = if hard && day.number == 6 then math.min(3, day.spec.hospital) else day.spec.hospital
          val plan = DispatchPlan(hospital, day.spec.pump, delta, coal, operation)
          val reading = DispatchRules.evaluate(day.spec, plan).fold(error => fail(s"${day.number}: $error"), identity)
          CityRules.settle(state, day, plan, reading)
        }
        assertEquals(CityRules.stage(finalState), CityStage.Saved)
      }
    }
    assertNotEquals(CityRules.generate(false, 0L).scenario, CityRules.generate(false, -1L).scenario)
  }

  test("high pressure has a winning eight-day strategy with maintenance and consecutive final supply") {
    import ConverterMode.*
    val plans = Vector(
      DispatchPlan(3, 2, 1, false),
      DispatchPlan(4, 1, 0, false, Some(Overdrive)),
      DispatchPlan(4, 2, -1, true),
      DispatchPlan(3, 2, 0, false, Some(Service)),
      DispatchPlan(4, 2, 0, true, Some(Overdrive)),
      DispatchPlan(3, 1, 0, false),
      DispatchPlan(4, 2, 1, false, Some(Overdrive)),
      DispatchPlan(4, 2, -1, true)
    )
    val states = plans.scanLeft(CityRules.pressureInitial) { (state, plan) =>
      val day = CityRules.day(state).getOrElse(fail("unexpected end"))
      val reading = DispatchRules.evaluate(day.spec, plan).fold(error => fail(s"day ${day.number}: $error"), identity)
      CityRules.settle(state, day, plan, reading)
    }
    assertEquals(states(4).wear, Some(0))
    assertEquals(states(6).wardReserve, 0)
    assertEquals(states(7).wear, Some(4))
    assertEquals(CityRules.stage(states.last), CityStage.Saved)
    val daySeven = CityRules.day(states(6)).getOrElse(fail("missing final"))
    val altered = states.last.copy(history = states.last.history.updated(6,
      states.last.history(6).copy(reading = DispatchReading(0, daySeven.spec.pump, daySeven.spec.bridge, 0, 0, 0))))
    assertEquals(CityRules.stage(altered), CityStage.Evacuated)
  }

  test("wear lockout, repair cost and simultaneous fuel spending are enforced") {
    import ConverterMode.*
    val spec = DispatchSpec(7, 1, 0, 1, 3, 1, 1, Some(4))
    assert(DispatchRules.evaluate(spec, DispatchPlan(3, 1, 0, false, Some(Overdrive))).isLeft)
    assert(DispatchRules.evaluate(spec, DispatchPlan(3, 1, 0, true, Some(Service))).isLeft)
    assertEquals(DispatchRules.evaluate(spec, DispatchPlan(3, 1, 0, false)).map(_.converted), Right(2))
    val repaired = DispatchRules.evaluate(spec, DispatchPlan(3, 1, 0, false, Some(Service)))
    assertEquals(repaired.map(reading => (reading.converted, reading.wear, reading.fuelSpent)), Right((3, Some(2), 1)))
  }

  test("storing cold on day one can resolve a later shortage") {
    val day = CityRules.day(CityRules.initial).getOrElse(fail("missing first day"))
    val plan = DispatchPlan(3, 1, 2, false)
    val reading = DispatchRules.evaluate(day.spec, plan).fold(fail(_), identity)
    val saved = CityRules.settle(CityRules.initial, day, plan, reading)
    assertEquals(saved.battery, 2)
    assertEquals(saved.version, 1)
    assertEquals(CityRules.initial.version, 0)
    val dayTwo = CityRules.day(saved).getOrElse(fail("missing second day"))
    val secondPlan = DispatchPlan(3, 2, 0, false)
    val secondReading = DispatchRules.evaluate(dayTwo.spec, secondPlan).fold(fail(_), identity)
    val beforeStorm = CityRules.settle(saved, dayTwo, secondPlan, secondReading)
    val storm = CityRules.day(beforeStorm).getOrElse(fail("missing storm"))
    val thirdPlan = DispatchPlan(4, 1, -2, false)
    val thirdReading = DispatchRules.evaluate(storm.spec, thirdPlan).fold(fail(_), identity)
    assertEquals(thirdReading.bridge, 2)
    assertEquals(thirdReading.battery, 0)
  }

  test("pump failure and bridge delivery both affect the next day") {
    val before = CityRules.initial.copy(version = 1)
    val day = CityRules.day(before).getOrElse(fail("missing day"))
    val plan = DispatchPlan(3, 0, 0, false)
    val reading = DispatchRules.evaluate(day.spec, plan).fold(fail(_), identity)
    val state = CityRules.settle(before, day, plan, reading)
    assert(!state.pumpOnline)
    assert(state.bridgeOnline)
    assertEquals(state.fuel, 2)
    assertEquals(CityRules.day(state).map(_.spec.fire), Some(5))
  }

  test("failing all hospital reserves damages integrity and final goals distinguish endings") {
    val before = CityRules.initial.copy(version = 5, wardReserve = 0)
    val day = CityRules.day(before).getOrElse(fail("missing final"))
    val rewards = DispatchPlan(4, 1, 0, false)
    val good = DispatchRules.evaluate(day.spec, rewards).fold(fail(_), identity)
    assertEquals(CityRules.stage(CityRules.settle(before, day, rewards, good)), CityStage.Saved)
    val badPlan = DispatchPlan(0, 7, 0, false)
    val bad = DispatchRules.evaluate(day.spec, badPlan).fold(fail(_), identity)
    assertEquals(CityRules.settle(before, day, badPlan, bad).integrity, 2)
    assertEquals(CityRules.stage(CityRules.settle(before, day, badPlan, bad)), CityStage.Evacuated)
    assertEquals(CityRules.stage(CityRules.settle(before.copy(integrity = 1), day, badPlan, bad)), CityStage.Lost)
  }
