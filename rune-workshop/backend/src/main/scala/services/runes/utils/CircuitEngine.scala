package services.runes.utils

import scala.annotation.tailrec
import services.runes.objects.*
import services.runes.objects.Device.*
import services.runes.objects.CircuitProblem.*
import services.runes.objects.apiTypes.*

private[runes] object CircuitEngine:
  private final case class Issue(problem: CircuitProblem, message: String, node: Option[String] = None)
  private final case class Frame(outputs: Map[Port, Energy], flows: Vector[Flow], goals: Vector[GoalResult])

  def run(level: Level, circuit: Circuit): PlayResult =
    validate(level, circuit).flatMap(nodes => simulate(nodes, circuit)) match
      case Left(issue) => PlayResult("invalid", Some(issue.problem.code), issue.message, issue.node, Vector.empty, Vector.empty)
      case Right(frame) =>
        val cleared = frame.goals.forall(goal => goal.received >= goal.required)
        val message = if cleared then "全部机关已启动。" else "线路运行完毕，仍有机关能量不足。"
        PlayResult(if cleared then "cleared" else "short", None, message, None, frame.flows, frame.goals)

  private def validate(level: Level, circuit: Circuit): Either[Issue, Vector[Node]] =
    val lookup = level.nodes.map(node => node.id -> node).toMap
    val wires = circuit.wires
    val active = wires.flatMap(wire => Vector(wire.from.node, wire.to.node)).toSet
    val nodes = level.nodes.filter(node => node.device.fixed || active(node.id))
    val connectionCheck = wires.foldLeft[Either[Issue, Unit]](Right(())) { (result, wire) =>
      result.flatMap { _ =>
        val from = lookup.get(wire.from.node).flatMap(_.device.outputs.lift(wire.from.index))
        val to = lookup.get(wire.to.node).flatMap(_.device.inputs.lift(wire.to.index))
        (from, to) match
          case (Some(output), Some(input)) if output == input => Right(())
          case (Some(output), Some(input)) =>
            Left(Issue(TypeMismatch, s"输入需要 ${input.label}，该线路提供 ${output.label}。", Some(wire.to.node)))
          case _ => Left(Issue(InvalidPort, "线路中存在无效端口。"))
      }
    }
    if wires.size > level.nodes.map(_.device.inputs.size).sum then Left(Issue(ExcessWires, "连线数量超出关卡端口容量。"))
    else if wires.map(_.from).distinct.size != wires.size || wires.map(_.to).distinct.size != wires.size then
      Left(Issue(DuplicatePort, "每个端口最多接一根线。"))
    else connectionCheck.flatMap { _ =>
      val connected = wires.map(_.to).toSet
      nodes.find(node => node.device.inputs.indices.exists(index => !connected(Port(node.id, index)))) match
        case Some(node) => Left(Issue(MissingInput, s"${node.name}仍有输入未连接。", Some(node.id)))
        case None => Right(nodes)
    }

  private def simulate(nodes: Vector[Node], circuit: Circuit): Either[Issue, Frame] =
    val byInput = circuit.wires.map(wire => wire.to -> wire).toMap

    def readyInputs(node: Node, frame: Frame): Option[Vector[(Wire, Energy)]] =
      val inputs = node.device.inputs.indices.flatMap { index =>
        byInput.get(Port(node.id, index)).flatMap(wire => frame.outputs.get(wire.from).map(energy => wire -> energy))
      }.toVector
      Option.when(inputs.size == node.device.inputs.size)(inputs)

    @tailrec
    def advance(remaining: Vector[Node], frame: Frame): Either[Issue, Frame] =
      if remaining.isEmpty then Right(frame)
      else
        remaining.iterator.flatMap(node => readyInputs(node, frame).map(node -> _)).nextOption() match
          case None => Left(Issue(Cycle, "线路存在回路，能量无法按依赖顺序传递。"))
          case Some((node, inputs)) =>
            val incoming = inputs.map { case (wire, energy) => Flow(wire, energy.element.code, energy.amount) }
            val values = inputs.map(_._2)
            val updated = node.device match
              case Goal(required) =>
                Right(frame.copy(goals = frame.goals :+ GoalResult(node.id, values.map(_.amount).sum, required.amount)))
              case device =>
                val split = circuit.splits.getOrElse(node.id, 3)
                evaluate(device, values, split).left.map { issue =>
                  val message = issue match
                    case InvalidSplit => s"${node.name}需要让两路都分到正数，收到 ${values.map(_.amount).sum} 点。"
                    case _ => s"${node.name}收到的能量不足以支付损耗。"
                  Issue(issue, message, Some(node.id))
                }.map { outputs =>
                  val mapped = outputs.zipWithIndex.map { case (energy, index) => Port(node.id, index) -> energy }
                  frame.copy(outputs = frame.outputs ++ mapped)
                }
            updated match
              case Left(issue) => Left(issue)
              case Right(next) => advance(remaining.filterNot(_.id == node.id), next.copy(flows = frame.flows ++ incoming))

    advance(nodes, Frame(Map.empty, Vector.empty, Vector.empty))

  def evaluate(device: Device, inputs: Vector[Energy], split: Int): Either[CircuitProblem, Vector[Energy]] =
    (device, inputs) match
      case (Source(energy), Vector()) => Right(Vector(energy))
      case (Split(element), Vector(energy)) if split > 0 && split < energy.amount =>
        Right(Vector(Energy(element, split), Energy(element, energy.amount - split)))
      case (Split(_), _) => Left(InvalidSplit)
      case (Merge(element), Vector(left, right)) => Right(Vector(Energy(element, left.amount + right.amount)))
      case (Convert(_, to, loss), Vector(energy)) if energy.amount > loss => Right(Vector(Energy(to, energy.amount - loss)))
      case (Convert(_, _, _), _) => Left(InsufficientConversion)
      case _ => Left(MissingInput)
