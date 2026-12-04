package services.runes.objects

final case class Level(id: Int, name: String, description: String, clue: String, nodes: Vector[Node]):
  def goals: Vector[Node] = nodes.filter(_.device.outputs.isEmpty)
