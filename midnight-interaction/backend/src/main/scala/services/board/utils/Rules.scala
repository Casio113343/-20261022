package services.board.utils

import services.board.objects.*

private[board] object Rules:
  private val cast = Set("许穗","邵野","闻夏","顾衡")
  private val answers = Vector(Set("仍然活着","已经死亡"),Set("可以返回","无法返回"),cast)
  private val flashes = Vector(12,14,19,22,24,28)
  private val visible = Map(14 -> Set("顾衡","闻夏","邵野"), 24 -> Set("许穗","闻夏","邵野"))

  val initial: BoardState = BoardState(
    Vector.fill(3)(Theory(Vector.empty, "", false)),
    Vector.fill(3)(Layout(Vector(Point(23,24), Point(77,24), Point(23,76), Point(77,76)),
      1, Point(0,0), Vector.empty)), Vector.empty, None)

  def aligned(start: Int): Boolean =
    start >= 0 && start <= 25 &&
      flashes.filter(t => t >= start && t <= start+10) == Vector(2,4,8).map(_+start)

  private def validLayout(l: Layout): Boolean =
    l.zoom >= 0.65 && l.zoom <= 2 && l.pan.x.abs <= 160 && l.pan.y.abs <= 160 &&
    l.positions.size == 4 && l.positions.forall(p => p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100) &&
    l.pairs.distinct == l.pairs && l.pairs.forall {
      case Vector(a,b) => a >= 0 && a < b && b < 4
      case _ => false
    }

  def validate(s: BoardState): Either[String,BoardState] =
    val validNotes = s.notes.size == 3 && s.notes.zip(answers).forall { (n,choices) =>
      (n.answer.isEmpty || choices.contains(n.answer)) && n.links.distinct == n.links &&
      n.links.forall(i => i >= 0 && i < 4)
    }
    Either.cond(validNotes, (), "无效的选项或连线").flatMap(_ =>
      Either.cond(s.layouts.size == 3 && s.layouts.forall(validLayout), (), "无效的白板坐标或关联")).flatMap(_ =>
      Either.cond(s.routes.isEmpty || (s.routes.size == 2 && s.routes.toSet == Set("leave","stay")), (), "两次实验需要不同路径")).flatMap(_ =>
      Either.cond(s.offset.forall(aligned), s, "三次灯光未完整匹配"))

  // checked 只表示提出核验申请。证据有效性和结论由当前快照重新计算。
  private def judge(s: BoardState, n: Theory, q: Int): Verdict =
    val refs = n.links.toSet
    def no(reason: String): Verdict = Verdict(false,reason)
    if !n.checked then no("待核验")
    else if n.answer.isEmpty then no("请选择推论。")
    else if refs.isEmpty then no("请将依据连到推论卡。")
    else if refs.contains(3) then no(Vector("掌声不能证明生命迹象。","手套数量不能解释箱底的行程。","木指架无法确认安装者。")(q))
    else q match
      case 0 if !Set(0,2).subsetOf(refs) => no("请同时引用临时指令和当事人的反应。")
      case 0 if n.answer == "仍然活着" => Verdict(true,"先换号后改写，沈砚至少活到 +05。")
      case 0 => no("谁在观众换号之后改写了白板？")
      case 1 if s.routes.size != 2 || !Set(0,1).subsetOf(refs) => no("请对照铅封范围与两次复位结果。")
      case 1 if n.answer == "可以返回" => Verdict(true,"正门未开，留在板上的人仍能返回。实验只证明可行。")
      case 1 => no("留在板上的演员随底板去了哪里？")
      case _ =>
        val excluded = s.offset.filter(aligned).flatMap(start => visible.get(start+4))
        if excluded.isEmpty || refs != Set(0,1,2) then no("请核对封闭名单、真人击打与同帧辨认。")
        else if excluded.exists(faces => cast.diff(faces) == Set(n.answer)) then
          Verdict(true, "同一瞬间，其余三人均在上层。早十秒的照片不能证明此刻的位置。")
        else no("请回看击打当帧，被指认的人在哪里？")

  def snapshot(revision: Long, state: BoardState): Snapshot =
    Snapshot(revision, state, state.notes.zipWithIndex.map((n,i) => judge(state,n,i)))
