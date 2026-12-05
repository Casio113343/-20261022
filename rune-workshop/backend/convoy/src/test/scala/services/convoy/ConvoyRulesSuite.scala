package services.convoy

import munit.FunSuite
import services.convoy.objects.*
import services.convoy.objects.ActionKind.*
import services.convoy.utils.ConvoyRules

final class ConvoyRulesSuite extends FunSuite:
  test("undiscovered ice cannot be read in the public map") {
    val initial = ConvoyRules.initial(fragileNorth = true).copy(position = Position(2, 0))
    val ice = Position(3, 0)
    def answer(state: ConvoyState): Option[String] =
      ConvoyRules.view("test", state).tiles.find(_.position == ice).flatMap(_.ice)
    assertEquals(answer(initial), None)
    val surveyed = ConvoyRules.act(initial, ConvoyAction(Scout, Some(ice))).fold(fail(_), identity)
    assertEquals(answer(surveyed), Some("fragile"))
    assertEquals(surveyed.version, 1)
    assertEquals(surveyed.fuel, initial.fuel)
    val crossed = ConvoyRules.act(surveyed, ConvoyAction(Move, Some(ice))).fold(fail(_), identity)
    assertEquals(crossed.hull, 1)
    assertEquals(crossed.cargo, 2)
  }

  test("a conservative route can deliver the full load before the deadline") {
    def move(x: Int, y: Int): ConvoyAction = ConvoyAction(Move, Some(Position(x, y)))
    val itinerary = Vector(move(1, 2), move(1, 3), move(2, 3), ConvoyAction(Resupply, None),
      move(2, 4), move(3, 4), move(4, 4), move(4, 3), ConvoyAction(Shelter, None), move(5, 3), move(5, 2))
    val arrived = itinerary.foldLeft(ConvoyRules.initial(fragileNorth = false)) { (state, action) =>
      ConvoyRules.act(state, action).fold(fail(_), identity)
    }
    assertEquals(ConvoyRules.view("test", arrived).stage, "delivered")
    assertEquals(arrived.cargo, 3)
  }

  test("a failed move is rejected and a shelter protects supplies during a weather front") {
    val initial = ConvoyRules.initial(fragileNorth = false).copy(position = Position(1, 0), version = 2, heat = 0)
    assert(ConvoyRules.act(initial, ConvoyAction(Move, Some(Position(5, 4)))).isLeft)
    val warmed = ConvoyRules.act(initial, ConvoyAction(Shelter, None)).fold(fail(_), identity)
    assertEquals(warmed.heat, 3)
    assertEquals(warmed.cargo, 3)
    assert(ConvoyRules.act(warmed, ConvoyAction(Shelter, None)).isLeft)
  }
