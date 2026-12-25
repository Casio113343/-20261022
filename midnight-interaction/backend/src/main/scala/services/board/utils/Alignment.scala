package services.board.utils

import services.board.objects.{FlashMatch,SyncReport}

private[board] object Alignment:
  val fps = 25
  val upper = Vector(12,14,19,22,24,28).map(_ * fps)
  val lower = Vector(2,4,8).map(_ * fps)
  val tolerance = 1

  // 只比较亮灯起始帧。先检查输入范围，再计算绝对帧，避免溢出。
  def compare(origin: Int): Either[String,SyncReport] =
    Either.cond(origin >= 0 && origin <= 25 * fps, origin, "偏移超出录像边界").map { start =>
      val rows = lower.map { local =>
        val projected = start + local
        val nearest = upper.minBy(t => (t - projected).abs)
        FlashMatch(local, projected, nearest, nearest - projected)
      }
      val shifts = rows.map(row => row.nearest - row.local).distinct
      val canonical = shifts.headOption.filter { offset =>
        shifts.size == 1 && (offset - start).abs <= tolerance &&
          upper.filter(t => t >= offset && t < offset + 10 * fps) == lower.map(_ + offset)
      }
      SyncReport(start,rows,canonical)
    }

  def exactSeconds(seconds: Int): Boolean =
    seconds >= 0 && seconds <= 25 &&
      compare(seconds * fps).exists(_.canonical.contains(seconds * fps))
