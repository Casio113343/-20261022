package services.runes.objects.apiTypes

import io.circe.Codec
import services.runes.objects.*

final case class NodeView(
  id: String, name: String, art: String, detail: String, fixed: Boolean,
  inputs: Vector[String], outputs: Vector[String], x: Int, y: Int
) derives Codec.AsObject

final case class LevelView(id: Int, name: String, description: String, nodes: Vector[NodeView]) derives Codec.AsObject

object LevelView:
  def from(level: Level): LevelView =
    LevelView(level.id, level.name, level.description, level.nodes.map { node =>
      val device = node.device
      NodeView(node.id, node.name, device.art, device.detail, device.fixed,
        device.inputs.map(_.code), device.outputs.map(_.code), node.x, node.y)
    })
