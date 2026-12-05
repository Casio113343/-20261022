package services.convoy.utils

import services.convoy.objects.*
import services.convoy.objects.Terrain.*

private[convoy] object ConvoyGenerator:
  private val baseMap = Vector(
    Vector(Snow, Camp, Road, Ice, Road, Snow),
    Vector(Snow, Road, Road, Blocked, Road, Road),
    Vector(Start, Road, Road, Blocked, Road, Hospital),
    Vector(Snow, Road, Depot, Ice, Camp, Road),
    Vector(Snow, Road, Road, Road, Road, Snow)
  )
  val legacy: ConvoyScenario = ConvoyScenario(baseMap, Set(3, 6, 9, 12), 3, 3)

  // 可变地块避开保底补给路线。整张地图上下翻转时，路、营地和中继站一起翻转。
  private val variableTiles = Vector(Position(0, 1), Position(4, 0), Position(4, 1), Position(5, 1), Position(2, 1))

  def generate(entropy: Long): ConvoyState =
    def selected(bit: Int): Boolean = ((entropy >>> bit) & 1L) != 0
    def extra(bit: Int): Int = if selected(bit) then 1 else 0
    def oriented(position: Position): Position =
      if selected(5) then position.copy(y = 4 - position.y) else position
    val variants = variableTiles.zipWithIndex.foldLeft(baseMap) { case (map, (position, index)) =>
      val field = if selected(index) then Snow else Road
      map.updated(position.y, map(position.y).updated(position.x, field))
    }
    val terrain = if selected(5) then variants.reverse else variants
    val fragile = Vector(Position(3, 0), Position(3, 3)).zipWithIndex.collect {
      case (position, index) if selected(index + 6) => oriented(position)
    }
    val fronts = Vector(2, 5, 8, 11).zipWithIndex.map { case (early, index) => early + extra(index + 8) }.toSet
    val scenario = ConvoyScenario(terrain, fronts, 3 + extra(12), 3 + extra(13))
    ConvoyState(Position(0, 2), 0, 8 + extra(14), 4 + extra(15), 3, 3, fragile, Vector.empty, Vector.empty,
      Vector("三箱药品已装车。至少把两箱完好送至曙灯医院。"), Some(scenario))
