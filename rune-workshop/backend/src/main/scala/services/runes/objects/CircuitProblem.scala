package services.runes.objects

enum CircuitProblem(val code: String):
  case InvalidPort extends CircuitProblem("invalid_port")
  case DuplicatePort extends CircuitProblem("duplicate_port")
  case TypeMismatch extends CircuitProblem("type_mismatch")
  case MissingInput extends CircuitProblem("missing_input")
  case Cycle extends CircuitProblem("cycle")
  case InvalidSplit extends CircuitProblem("invalid_split")
  case InsufficientConversion extends CircuitProblem("insufficient_conversion")
  case ExcessWires extends CircuitProblem("excess_wires")
