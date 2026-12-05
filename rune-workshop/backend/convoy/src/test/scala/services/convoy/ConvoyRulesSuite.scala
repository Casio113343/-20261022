package services.convoy

import munit.FunSuite
import io.circe.syntax.*
import services.convoy.objects.*
import services.convoy.objects.ActionKind.*
import services.convoy.utils.{ConvoyGenerator, ConvoyRules}

final class ConvoyRulesSuite extends FunSuite:
  private def legacy(fragileNorth: Boolean): ConvoyState =
    val fragile = if fragileNorth then Position(3, 0) else Position(3, 3)
    ConvoyGenerator.generate(0L).copy(fragileIce = Vector(fragile), scenario = None)

  private def conservativeItinerary(mirror: Boolean): Vector[ConvoyAction] =
    def move(x: Int, y: Int): ConvoyAction = ConvoyAction(Move, Some(Position(x, if mirror then 4 - y else y)))
    Vector(move(1, 2), move(1, 3), move(2, 3), ConvoyAction(Resupply, None),
      move(2, 4), move(3, 4), move(4, 4), move(4, 3), ConvoyAction(Shelter, None), move(5, 3), move(5, 2))

  test("undiscovered ice cannot be read in the public map") {
    val initial = legacy(fragileNorth = true).copy(position = Position(2, 0))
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
    val arrived = conservativeItinerary(mirror = false).foldLeft(legacy(fragileNorth = false)) { (state, action) =>
      ConvoyRules.act(state, action).fold(fail(_), identity)
    }
    assertEquals(ConvoyRules.view("test", arrived).stage, "delivered")
    assertEquals(arrived.cargo, 3)
  }

  test("a failed move is rejected and a shelter protects supplies during a weather front") {
    val initial = legacy(fragileNorth = false).copy(position = Position(1, 0), version = 2, heat = 0)
    assert(ConvoyRules.act(initial, ConvoyAction(Move, Some(Position(5, 4)))).isLeft)
    val warmed = ConvoyRules.act(initial, ConvoyAction(Shelter, None)).fold(fail(_), identity)
    assertEquals(warmed.heat, 3)
    assertEquals(warmed.cargo, 3)
    assert(ConvoyRules.act(warmed, ConvoyAction(Shelter, None)).isLeft)
  }

  test("both map orientations remain playable for every weather and inventory combination") {
    (0 until 512).foreach { combination =>
      val mirror = (combination & 1) == 1
      val entropy = ((combination >>> 1).toLong << 8) | (if mirror then 32L else 0L)
      val initial = ConvoyGenerator.generate(entropy)
      val arrived = conservativeItinerary(mirror).foldLeft(initial) { (state, action) =>
        ConvoyRules.act(state, action).fold(error => fail(s"$combination: $error"), identity)
      }
      assertEquals(ConvoyRules.view("test", arrived).stage, "delivered")
      assertEquals(arrived.cargo, 3)
    }
  }

  test("scenario changes across entropy samples and roundtrips without revealing ice conditions") {
    val one = ConvoyGenerator.generate(0L)
    val another = ConvoyGenerator.generate(65535L)
    assertNotEquals(one.scenario, another.scenario)
    assertNotEquals((one.fuel, one.heat), (another.fuel, another.heat))
    assertEquals(another.asJson.as[ConvoyState], Right(another))
    assert(ConvoyRules.view("test", another).tiles.forall(_.ice.isEmpty))
    val oldSave = legacy(fragileNorth = false)
    assertEquals(oldSave.asJson.mapObject(_.remove("scenario")).as[ConvoyState], Right(oldSave))
  }
