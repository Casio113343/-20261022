import {inspect,lit,upperLights,lastOrigin,timecode} from '../src/pages/Desk/functions/frames.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {compareTracks, maxOffset, facesAt, witnesses} from '../src/pages/Desk/functions/timing.ts'
import {advanceStage,openStage,type Action} from '../src/pages/Desk/functions/stage.ts'
import {assess,toggle,empty} from '../src/pages/Desk/functions/proof.ts'

test('两种试排留下两个人选，只有一组灯序完整',()=>{
  const all=Array.from({length:maxOffset+1},(_,i)=>i)
  assert.deepEqual(all.filter(i=>compareTracks(i).kind==='match'),[20])
  assert.deepEqual(compareTracks(10),{kind:'conflict',local:8,projected:18,closest:19})
  assert.deepEqual([14,24].map(t=>witnesses.filter(n=>!facesAt(t).includes(n))),[['许穗'],['顾衡']])
})
test('两种复位顺序等价，重复路线不计第二次',()=>{
  const routes:readonly Action[]=['inspect','section','lower','leave','raise','retry','lower','leave','raise']
  const one=routes.reduce(advanceStage,openStage())
  assert.deepEqual(one.results,['leave'])
  const other:readonly Action[]=['retry','lower','stay','raise']
  assert.deepEqual(other.reduce(advanceStage,one).results,['leave','stay'])
  assert.deepEqual(one.results,['leave'])
  const reverse:readonly Action[]=['inspect','section','lower','stay','raise','retry','lower','leave','raise']
  assert.deepEqual(reverse.reduce(advanceStage,openStage()).results,['stay','leave'])
})
test('单猜、错帧、缺前提、误用道具均无法指认',()=>{
  const claim={...empty,answer:'顾衡',links:[0,1,2],checked:true}
  assert.ok(assess(2,claim,true,20)[0])
  assert.ok(!assess(2,claim,true,10)[0])
  for(const i of [0,1,2,3]){
    const next=toggle(claim,i)
    assert.ok(!next.checked&&!assess(2,next,true,20)[0])
  }
  assert.equal(claim.links.length,3)
  assert.deepEqual(witnesses.filter(answer=>assess(2,{...claim,answer},true,20)[0]),['顾衡'])
})

test('双轨帧差与时间码',()=>{
  const accepted=Array.from({length:lastOrigin+1},(_,i)=>i).filter(i=>inspect(i).canonical!==null)
  assert.deepEqual(accepted,[499,500,501])
  assert.deepEqual(inspect(250).rows.map(row=>row.delta),[0,0,25])
  assert.equal(timecode(99),'03:24')
  assert.equal(timecode(100),'04:00')
  assert.equal(lit(upperLights,599),false)
  assert.equal(lit(upperLights,600),true)
  assert.throws(()=>inspect(.5))
})
