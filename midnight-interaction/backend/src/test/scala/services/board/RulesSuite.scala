package services.board

import services.board.objects.*
import services.board.utils.Rules

class RulesSuite extends munit.FunSuite:
  val initial = Rules.initial
  val accusation = Theory(Vector(0,1,2),"顾衡",true)
  val trial = initial.copy(notes = initial.notes.updated(2,accusation),offset = Some(20))

  test("三闪唯一解，非法偏移不能写入") {
    assertEquals((0 to 25).filter(Rules.aligned).toList,List(20))
    assert(Rules.validate(trial.copy(offset=Some(10))).isLeft)
  }
  test("无校时、少前提和指错人不能通过") {
    def passed(s: BoardState) = Rules.snapshot(0,s).verdicts.last.passed
    assert(passed(trial))
    assert(!passed(trial.copy(offset=None)))
    List(accusation.copy(answer="许穗"),accusation.copy(links=Vector(0,2)),accusation.copy(links=Vector(0,1,2,3))).foreach { n =>
      assert(!passed(trial.copy(notes=trial.notes.updated(2,n))))
    }
  }
  test("不可变更新，越界、重复实验与自连被拒绝") {
    val layout = initial.layouts.head
    assert(Rules.validate(initial.copy(layouts=Vector.fill(3)(layout.copy(zoom=4)))).isLeft)
    assert(Rules.validate(initial.copy(layouts=Vector.fill(3)(layout.copy(pairs=Vector(Vector(1,1)))))).isLeft)
    assert(Rules.validate(initial.copy(routes=Vector("leave","leave"))).isLeft)
    assertEquals(initial.notes.last.answer,"")
  }
  test("前两题须证据支持，实验不能替代身份核验") {
    val state = initial.copy(notes=Vector(Theory(Vector(0,2),"仍然活着",true),Theory(Vector(0,1),"可以返回",true),accusation))
    assertEquals(Rules.snapshot(1,state).verdicts.map(_.passed),Vector(true,false,false))
    assertEquals(Rules.snapshot(2,state.copy(routes=Vector("stay","leave"))).verdicts.map(_.passed),Vector(true,true,false))
  }
