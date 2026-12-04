package services.runes.objects

enum Device:
  case Source(energy: Energy)
  case Split(element: Element)
  case Merge(element: Element)
  case Convert(from: Element, to: Element, loss: Int)
  case Goal(required: Energy)

  def inputs: Vector[Element] = this match
    case Source(_) => Vector.empty
    case Split(element) => Vector(element)
    case Merge(element) => Vector(element, element)
    case Convert(from, _, _) => Vector(from)
    case Goal(required) => Vector(required.element)

  def outputs: Vector[Element] = this match
    case Source(energy) => Vector(energy.element)
    case Split(element) => Vector(element, element)
    case Merge(element) => Vector(element)
    case Convert(_, to, _) => Vector(to)
    case Goal(_) => Vector.empty

  def art: String = this match
    case Source(_) => "source"
    case Split(_) => "split"
    case Merge(_) => "merge"
    case Convert(_, _, _) => "convert"
    case Goal(Energy(Element.Fire, _)) => "gate"
    case Goal(Energy(Element.Cold, _)) => "pump"

  def detail: String = this match
    case Source(energy) => s"输出 ${energy.amount} 点 ${energy.element.label}"
    case Split(element) => s"${element.label}分成两路"
    case Merge(element) => s"合并两路${element.label}"
    case Convert(from, to, 0) => s"${from.label}等量转为${to.label}"
    case Convert(from, to, loss) => s"${from.label}转为${to.label}，损耗 $loss 点"
    case Goal(energy) => s"需要 ${energy.amount} 点 ${energy.element.label}"

  def fixed: Boolean = this match
    case Source(_) | Goal(_) => true
    case _ => false
