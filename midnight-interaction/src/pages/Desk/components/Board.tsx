import {Wall} from './Wall'
import type {Layout,Snapshot} from '../objects/BoardState'
import {questions,assess,toggle,type Theory,type Topic} from '../functions/proof'
import {witnesses} from '../functions/timing'

const cards=[
  [['B1　观众席','临时换票','+02　317 号空缺，观众重抽并喊出 271。'],['A1　前排笔录','零点钟响','正面玻璃泛红，沈砚屈膝倒下。'],['B1　侧面镜头','白板改号','+05　能看清沈砚的脸。他亲手擦去 317，写下 271。'],['A2　录音','礼堂掌声','+08　黑幕升起，掌声渐响。']],
  [['B2　查验','09 号铅封','跨过正门接缝。救援剪封前一直完好。'],['B2　对照实验','两次复位','走出时空箱，留在板上则随板返回。'],['B2　运行纸带','一次往返','底板下行后复位，没有称重记录。'],['A2　证词','四只白手套','闻夏看见四只手套搭在柱头。']],
  [['D1　安保','五人封闭区','仅沈砚、许穗、邵野、闻夏、顾衡。全程无人出入。'],['C2 + D2　对时','同帧辨认','+24　台下击打时，台上有许穗、邵野、闻夏。'],['C1　检修片与鉴定','真人袭击','本机第 4 秒，另一人击中沈砚，造成唯一致命伤。'],['D3　物证','木指架','一只白手套套在柱头支架上，无法确认安装者。']]
] as const
const prompts=['零点后第 5 秒，沈砚怎样了？','不打开正门，人能随机关返回吗？','谁在台下亲手袭击了沈砚？']
const answers=[['已经死亡','仍然活着'],['可以返回','无法返回'],witnesses] as const
type Props=Readonly<{layout:Layout;arrange:(l:Layout)=>void;server?:Snapshot;online:boolean;q:Topic;select:(q:Topic)=>void;stage:boolean;offset?:number;go:(i:number)=>void;notes:readonly Theory[];edit:(t:Theory)=>void}>
export function Board({layout,arrange,server,online,q,select,stage,offset,go,notes,edit}:Props){
  const t=notes[q]!
  const verdict=(i:Topic,n:Theory):readonly [boolean,string]=>online
    ?[server?.verdicts[i]?.passed??false,server?.verdicts[i]?.message??'等待后端核验']
    :assess(i,n,stage,offset)
  const [good,message]=verdict(q,t)
  const passed=t.checked&&good
  const complete=notes.every((n,i)=>n.checked&&verdict(i as Topic,n)[0])
  const flip=(i:number)=>edit(toggle(t,i))
  return <div className="grid gap-4 lg:grid-cols-[1fr_306px]">
    <div className="panel overflow-hidden">
      <div className="grid grid-cols-3 text-sm">{questions.map((name,i)=><button key={name} className={'py-4 border-b-2 '+(q===i?'text-[#efbf7b] border-current':'border-transparent')} onClick={()=>select(i as Topic)}>{notes[i]?.checked&&verdict(i as Topic,notes[i]!)[0]?'✓ ':i+1+'　'}{name}</button>)}</div>
      <Wall key={q} cards={cards[q]} {...{layout,arrange,passed,flip}} links={t.links} goal={t.answer||prompts[q]!}
        locked={q===1&&!stage||q===2&&offset===undefined} unlock={()=>go(q)}/>
    </div>
    <aside className="panel flex flex-col gap-4 p-5">
      <div className="label">调查笔记　/　0{q+1}</div>
      <h2 className="text-xl font-bold">{prompts[q]}</h2>
      <p className="text-sm leading-6 text-[#a8beb6]">拖纸片移动，拖图钉到另一张卡建立关联，拖到推论或点纸片作为依据。重复连接可撤线。拖空处平移，滚轮缩放。</p>
      {q===0&&<small className="label">配图为情境重现，核验以卡面记录为准。</small>}
      <div className="grid grid-cols-2 gap-2">{answers[q].map(a=><button key={a} aria-pressed={t.answer===a} className={'btn '+(t.answer===a?'primary':'')} onClick={()=>edit({...t,answer:a,checked:false})}>{a}</button>)}</div>
      <div aria-live="polite" className="min-h-24 border-y border-white/15 py-4 text-sm leading-6">
        {t.checked?<span className={good?'text-[#8ad5bc]':'text-[#efbf7b]'}>{message}</span>:<span>{['先分清「倒下」和「死亡」。','模型可以验证哪一种可能？','把击打瞬间能明确在场的人逐一排除。'][q]}</span>}
      </div>
      {complete&&<p className="text-[#8ad5bc]">三项推论均已核验。直接袭击者已确认，动机仍需另行核实。</p>}
      <div className="mt-auto flex gap-2">
        <button className="btn" disabled={!t.links.length} onClick={()=>flip(t.links[t.links.length-1]!)}>撤一线</button>
        <button className="btn primary flex-1" onClick={()=>passed&&!complete?select(((q+1)%3) as Topic):edit({...t,checked:true})}>{passed&&!complete?'下一项 →':'核验推论'}</button>
      </div>
    </aside>
  </div>
}
