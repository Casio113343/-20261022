package services.runes.utils

import services.runes.objects.*
import services.runes.objects.Device.*

// 仅用于验证关卡可解。
private[runes] object HintSolver:
  private final case class Search(circuit: Circuit, available: Vector[(Port, Energy)], pending: Vector[Node])

  // 只从已产生能量的端口取输入，因此搜索无需枚举或清理回路。
  def solve(level: Level, draft: Circuit): Option[Circuit] =
    val sources = level.nodes.flatMap { node =>
      node.device match
        case Source(energy) => Some(Port(node.id, 0) -> energy)
        case _ => None
    }
    val pending = level.nodes.filterNot(node => sources.exists(_._1.node == node.id))

    def bind(
      inputs: Vector[Element],
      available: Vector[(Port, Energy)],
      preferred: Vector[Option[Port]]
    ): Iterator[Vector[(Port, Energy)]] =
      if inputs.isEmpty then Iterator.single(Vector.empty)
      else
        available.filter(_._2.element == inputs.head)
          .sortBy(entry => !preferred.headOption.flatten.contains(entry._1)).iterator.flatMap { entry =>
            bind(inputs.tail, available.filterNot(_._1 == entry._1), preferred.drop(1)).map(entry +: _)
          }

    def search(state: Search): Iterator[Circuit] =
      if state.pending.forall(!_.device.outputs.isEmpty) then Iterator.single(state.circuit)
      else state.pending.iterator.flatMap { node =>
        val ports = node.device.inputs.indices.map(Port(node.id, _)).toVector
        val preferred = ports.map(port => draft.wires.find(_.to == port).map(_.from))
        bind(node.device.inputs, state.available, preferred).flatMap { selected =>
          val wires = selected.map(_._1).zip(ports).map(Wire.apply)
          val values = selected.map(_._2)
          val consumed = selected.map(_._1).toSet
          val rest = state.available.filterNot(entry => consumed(entry._1))
          val splits = node.device match
            case Split(_) => (1 until values.map(_.amount).sum).toVector.sortBy(v => !draft.splits.get(node.id).contains(v))
            case _ => Vector(0)
          splits.iterator.flatMap { split =>
            val outputs = node.device match
              case Goal(required) => Option.when(values.map(_.amount).sum >= required.amount)(Vector.empty)
              case device => CircuitEngine.evaluate(device, values, split).toOption
            outputs.iterator.flatMap { produced =>
              val available = rest ++ produced.zipWithIndex.map { case (energy, index) => Port(node.id, index) -> energy }
              val settings = if split > 0 then state.circuit.splits.updated(node.id, split) else state.circuit.splits
              search(Search(Circuit(state.circuit.wires ++ wires, settings), available, state.pending.filterNot(_.id == node.id)))
            }
          }
        }
      }

    search(Search(Circuit(Vector.empty, Map.empty), sources, pending)).find(CircuitEngine.run(level, _).cleared)
