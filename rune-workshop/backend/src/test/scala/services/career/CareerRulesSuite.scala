package services.career

import munit.FunSuite
import services.career.objects.*
import services.career.objects.CareerMode.*
import services.career.utils.CareerRules

final class CareerRulesSuite extends FunSuite:
  test("verified wins influence title, level and unlocks by specialization") {
    val fresh = CareerRules.view("test", Vector.empty)
    assertEquals(fresh.level, 1)
    assert(!CareerRules.allows(fresh, "convoy", "fuel"))
    val convoy = CareerRules.view("test", Vector(CareerRecord(Convoy, "满载送达", 3)))
    assertEquals(convoy.title, "雪路领航员")
    assert(CareerRules.allows(convoy, "convoy", "fuel"))
    assert(!CareerRules.allows(convoy, "city", "fuel"))
    val combined = CareerRules.view("test", convoy.records ++ Vector(CareerRecord(City, "胜利", 2), CareerRecord(City, "高压胜利", 3)))
    assertEquals(combined.level, 3)
    assertEquals(combined.title, "符文调度员")
    assert(CareerRules.allows(combined, "city", "ward"))
    assert(!CareerRules.allows(combined, "convoy", "lining"))
  }
