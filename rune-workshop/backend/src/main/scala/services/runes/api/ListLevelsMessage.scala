package services.runes.api

import cats.effect.IO
import services.runes.objects.apiTypes.LevelView
import services.runes.utils.LevelCatalog
import services.system.api.StatelessMessage

final case class ListLevelsMessage() extends StatelessMessage[Vector[LevelView]]:
  def plan: IO[Vector[LevelView]] = IO.pure(LevelCatalog.levels.map(LevelView.from))
