package services.runes.utils

import services.runes.objects.*
import services.runes.objects.Device.*
import services.runes.objects.Element.*

private[runes] object LevelCatalog:
  val levels: Vector[Level] = Vector(
    Level(1, "炉心试火", "将火能送入熔火门，让工坊恢复供能。", "连线必须从输出端连到同类输入端。", Vector(
      Node("core", "炉芯", Source(Energy(Fire, 4)), 18, 49),
      Node("gate", "熔火门", Goal(Energy(Fire, 4)), 82, 49)
    )),
    Level(2, "双路供能", "同一座炉芯，既要熔开炉门，也要启动冷却泵。", "分流会保留能量总和。分别检查机关需要的能量种类和最低点数。", Vector(
      Node("core", "炉芯", Source(Energy(Fire, 6)), 12, 49),
      Node("split", "分流符文", Split(Fire), 37, 49),
      Node("convert", "转化符文", Convert(Fire, Cold, 0), 62, 73),
      Node("gate", "熔火门", Goal(Energy(Fire, 4)), 87, 23),
      Node("pump", "冷却泵", Goal(Energy(Cold, 2)), 87, 73)
    )),
    Level(3, "余火汇聚", "两个小炉芯各自都无法驱动机关。", "需要两路输入的符文，只有在两路能量都到达后才会触发。", Vector(
      Node("coreA", "南炉芯", Source(Energy(Fire, 2)), 16, 25),
      Node("coreB", "北炉芯", Source(Energy(Fire, 3)), 16, 73),
      Node("merge", "合流符文", Merge(Fire), 49, 49),
      Node("gate", "熔火门", Goal(Energy(Fire, 5)), 83, 49)
    )),
    Level(4, "寒能盈亏", "转化每次损耗 1 点。只有给两座机关留下足够的能量才能过关。", "转化后的点数才计入机关供能。试运行可以显示每段的实际能量。", Vector(
      Node("coreA", "主炉芯", Source(Energy(Fire, 4)), 12, 23),
      Node("coreB", "副炉芯", Source(Energy(Fire, 3)), 12, 73),
      Node("merge", "合流符文", Merge(Fire), 33, 49),
      Node("split", "分流符文", Split(Fire), 52, 49),
      Node("convert", "有损转化符文", Convert(Fire, Cold, 1), 71, 73),
      Node("gate", "熔火门", Goal(Energy(Fire, 3)), 88, 23),
      Node("pump", "冷却泵", Goal(Energy(Cold, 3)), 88, 73)
    ))
  )

  def find(id: Int): Option[Level] = levels.find(_.id == id)
