package services.campaign

import munit.FunSuite
import services.campaign.objects.CityStage
import services.campaign.utils.CityRules
import services.runes.objects.*
import services.runes.utils.DispatchRules

final class CityRulesSuite extends FunSuite:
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
