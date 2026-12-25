import {useState} from 'react'
import {questions,assess,toggle,type Theory,type Topic} from '../functions/proof'
import {witnesses} from '../functions/timing'

const cards=[
  [['B1　观众席','临时换票','+02　317 号空缺，观众重抽并喊出 271。'],['A1　前排笔录','零点钟响','正面玻璃泛红，沈砚屈膝倒下。'],['B1　侧面镜头','白板改号','+05　能看清沈砚的脸。他亲手擦去 317，写下 271。'],['A2　录音','礼堂掌声','+08　黑幕升起，掌声渐响。']],
  [['B2　查验','09 号铅封','跨过正门接缝。救援剪封前一直完好。'],['B2　对照实验','两次复位','走出时空箱，留在板上则随板返回。'],['B2　运行纸带','一次往返','底板下行后复位，没有称重记录。'],['A2　证词','四只白手套','闻夏看见四只手套搭在柱头。']],
  [['D1　安保','五人封闭区','仅沈砚、许穗、邵野、闻夏、顾衡。全程无人出入。'],['C2 + D2　对时','同帧辨认','+24　台下击打时，台上有许穗、邵野、闻夏。'],['C1　检修片与鉴定','真人袭击','本机第 4 秒，另一人击中沈砚，造成唯一致命伤。'],['D3　物证','木指架','一只白手套套在柱头支架上，无法确认安装者。']]
] as const
const prompts=['零点后第 5 秒，沈砚怎样了？','不打开正门，人能随机关返回吗？','谁在台下亲手袭击了沈砚？']
const answers=[['已经死亡','仍然活着'],['可以返回','无法返回'],witnesses] as const
type Props=Readonly<{q:Topic;select:(q:Topic)=>void;stage:boolean;offset?:number;go:(i:number)=>void;notes:readonly Theory[];edit:(t:Theory)=>void}>
export function Board({q,select,stage,offset,go,notes,edit}:Props){
  const [moving,move]=useState<Readonly<{i:number;x:number;y:number}>>()
  const t=notes[q]!
  const [good,message]=assess(q,t,stage,offset)
  const passed=t.checked&&good
  const complete=notes.every((n,i)=>n.checked&&assess(i as Topic,n,stage,offset)[0])
  const flip=(i:number)=>edit(toggle(t,i))
  return <div className="grid gap-4 lg:grid-cols-[1fr_306px]">
    <div className="panel overflow-hidden">
      <div className="grid grid-cols-3 text-sm">{questions.map((name,i)=><button key={name} className={'py-4 border-b-2 '+(q===i?'text-[#efbf7b] border-current':'border-transparent')} onClick={()=>select(i as Topic)}>{notes[i]?.checked&&assess(i as Topic,notes[i]!,stage,offset)[0]?'✓ ':i+1+'　'}{name}</button>)}</div>
      <div className="relative h-[585px] sm:h-[490px] bg-[#322e28] bg-[radial-gradient(#726252_0.8px,transparent_0.8px)] bg-size-[13px_13px] shadow-inner">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full pointer-events-none">
          {[...t.links,...(moving?[moving.i]:[])].map((i,j)=><line key={j} x1={i%2?78:22} y1={i<2?32:68} x2={moving?.i===i?moving.x:50} y2={moving?.i===i?moving.y:50} stroke="#f06751" strokeWidth="3" vectorEffect="non-scaling-stroke"/>)}
        </svg>
        {cards[q].map(([ref,title,body],i)=>{
          const locked=i===1&&((q===1&&!stage)||(q===2&&offset===undefined))
          const linked=t.links.includes(i)
          return <button key={ref} aria-pressed={linked} style={{left:i%2?'56%':'4%',top:i<2?'4%':'68%',rotate:i%3===0?'-1deg':'1deg'}}
            className={'absolute h-[28%] w-[40%] sm:px-5 px-2 py-1 text-left shadow-lg touch-none '+(locked?'bg-[#19413e] text-[#efbf7b] border border-dashed':(linked?'bg-[#ffe4bc] ring-2 ring-[#ea725c]':'bg-[#f4edda] hover:bg-white')+' text-[#213132]')}
            onPointerDown={e=>{if(!locked){e.currentTarget.setPointerCapture(e.pointerId);move({i,x:i%2?78:22,y:i<2?32:68})}}}
            onPointerMove={e=>{if(moving?.i===i){const box=e.currentTarget.parentElement!.getBoundingClientRect();move({i,x:(e.clientX-box.left)*100/box.width,y:(e.clientY-box.top)*100/box.height})}}}
            onPointerUp={e=>{if(!moving)return
              const target=document.elementFromPoint(e.clientX,e.clientY)
              if(target?.closest('[data-goal]')||e.currentTarget.contains(target))flip(i)
              move(undefined)}}
            onLostPointerCapture={()=>move(undefined)}
            onClick={e=>{if(locked)go(q);else if(e.detail===0)flip(i)}}>
            <span className="block text-xs opacity-75">{ref} {linked?'· 已连':''}</span>
            <strong className="block my-1 text-base sm:text-xl font-serif">{locked?'取回记录 →':title}</strong>
            <span className="block text-xs sm:text-sm leading-relaxed">{locked?(q===1?'去舞台完成两种实验':'去双轨比对回执灯'):body}</span>
            <i className={'absolute left-1/2 size-4 -translate-x-1/2 rounded-full border-2 border-black/20 shadow-md '+(i<2?'-bottom-2 ':'-top-2 ')+(linked?'bg-red-600':'bg-[#cf9757]')}/>
          </button>
        })}
        <div data-goal className="absolute top-1/2 left-1/2 w-[80%] max-w-84 -translate-1/2 rounded border border-[#efbf7b] bg-[#102224] p-4 text-center shadow-lg">
          <span className="label">{passed?'已核验':'待证推论'}　/　{t.links.length} 条线</span>
          <p className="mt-1 text-lg font-bold text-[#efbf7b]">{t.answer||prompts[q]}</p>
        </div>
      </div>
    </div>
    <aside className="panel flex flex-col gap-4 p-5">
      <div className="label">调查笔记　/　0{q+1}</div>
      <h2 className="text-xl font-bold">{prompts[q]}</h2>
      <p className="text-sm leading-6 text-[#a8beb6]">点击卡片，或把它拖到中心引出红线。只连能支持判断的材料，再点一次撤线。</p>
      <div className="grid grid-cols-2 gap-2">{answers[q].map(a=><button key={a} aria-pressed={t.answer===a} className={'btn '+(t.answer===a?'primary':'')} onClick={()=>edit({...t,answer:a,checked:false})}>{a}</button>)}</div>
      <div aria-live="polite" className="min-h-24 border-y border-white/15 py-4 text-sm leading-6">
        {t.checked?<span className={good?'text-[#8ad5bc]':'text-[#efbf7b]'}>{message}</span>:<span>{['先分清「倒下」和「死亡」。','模型可以验证哪一种可能？','把击打瞬间能明确在场的人逐一排除。'][q]}</span>}
      </div>
      {complete&&<p className="text-[#8ad5bc]">三项推论均已核验。样机到此结束，座椅下的信留给正式版。</p>}
      <div className="mt-auto flex gap-2">
        <button className="btn" disabled={!t.links.length} onClick={()=>flip(t.links[t.links.length-1]!)}>撤一线</button>
        <button className="btn primary flex-1" onClick={()=>passed&&!complete?select(((q+1)%3) as Topic):edit({...t,checked:true})}>{passed&&!complete?'下一项 →':'核验推论'}</button>
      </div>
    </aside>
  </div>
}
