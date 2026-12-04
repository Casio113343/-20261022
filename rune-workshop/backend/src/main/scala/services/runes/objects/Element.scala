package services.runes.objects

enum Element(val label: String, val code: String):
  case Fire extends Element("火能", "fire")
  case Cold extends Element("寒能", "cold")
