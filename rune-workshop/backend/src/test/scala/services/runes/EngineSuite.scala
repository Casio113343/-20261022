package services.runes

import munit.FunSuite
import services.runes.objects.*
import services.runes.objects.Device.*
import services.runes.objects.Element.*
import services.runes.utils.*

final class EngineSuite extends FunSuite:
  private def wire(from: String, to: String, output: Int = 0, input: Int = 0): Wire =
    Wire(Port(from, output), Port(to, input))

  private val empty = Circuit(Vector.empty, Map.empty)

  test("all authored levels have a deterministic solution that the engine accepts") {
    LevelCatalog.levels.foreach { level =>
      val solution = HintSolver.solve(level, empty)
      assert(solution.nonEmpty, level.name)
      assertEquals(HintSolver.solve(level, empty), solution)
      assert(solution.exists(circuit => CircuitEngine.run(level, circuit).cleared), level.name)
    }
  }

  test("the same graph can be short or clear depending on energy distribution") {
    val level = LevelCatalog.levels(1)
    val draft = Circuit(Vector(wire("core", "split"), wire("split", "gate"), wire("split", "convert", 1), wire("convert", "pump")), Map.empty)
    val short = CircuitEngine.run(level, draft)
    assertEquals(short.status, "short")
    assertEquals(short.goals.map(_.received).sum, 6)
    val clear = CircuitEngine.run(level, draft.copy(splits = Map("split" -> 4)))
    assert(clear.cleared)
    assertEquals(clear.goals.map(_.received), Vector(4, 2))
    assertEquals(clear.flows.last.element, "cold")
    assertEquals(clear, CircuitEngine.run(level, draft.copy(splits = Map("split" -> 4))))
  }

  test("invalid element, missing input, duplicate port and impossible split are explicit") {
    val level = LevelCatalog.levels(1)
    assertEquals(CircuitEngine.run(level, Circuit(Vector(wire("core", "pump")), Map.empty)).code, Some("type_mismatch"))
    assertEquals(CircuitEngine.run(level, empty).code, Some("missing_input"))
    val duplicate = Circuit(Vector(wire("core", "gate"), wire("core", "split")), Map.empty)
    assertEquals(CircuitEngine.run(level, duplicate).code, Some("duplicate_port"))
    val draft = Circuit(Vector(wire("core", "split"), wire("split", "gate"), wire("split", "convert", 1), wire("convert", "pump")), Map("split" -> 6))
    assertEquals(CircuitEngine.run(level, draft).code, Some("invalid_split"))
  }

  test("two mutually dependent runes cannot execute") {
    val level = Level(0, "", "", "", Vector(Node("a", "A", Split(Fire), 0, 0), Node("b", "B", Split(Fire), 0, 0)))
    val circuit = Circuit(Vector(wire("a", "b"), wire("b", "a")), Map.empty)
    assertEquals(CircuitEngine.run(level, circuit).code, Some("cycle"))
  }

  test("lossy transmutation cannot produce zero or negative energy") {
    assertEquals(CircuitEngine.evaluate(Convert(Fire, Cold, 1), Vector(Energy(Fire, 1)), 0), Left(CircuitProblem.InsufficientConversion))
    assertEquals(CircuitEngine.evaluate(Convert(Fire, Cold, 1), Vector(Energy(Fire, 4)), 0), Right(Vector(Energy(Cold, 3))))
  }
