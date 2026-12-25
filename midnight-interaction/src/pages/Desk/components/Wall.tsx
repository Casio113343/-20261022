import {useRef,useEffect,useState,type PointerEvent} from 'react'
import {home,type Point,type Layout} from '../objects/BoardState'

type Card=readonly [string,string,string]
type Props=Readonly<{cards:readonly Card[];layout:Layout;arrange:(next:Layout)=>void;links:readonly number[];flip:(i:number)=>void;goal:string;locked:boolean;unlock:()=>void;passed:boolean}>
type Drag=Readonly<{kind:'move'|'line'|'pan';i:number;start:Point;pos:Point;from:Point}>
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v))
const point=(x:number,y:number)=>({x,y})
const limit=(v:number)=>clamp(v,-160,160)
const prints=new URL('../../../assets/prints.png',import.meta.url).href
const paper=new URL('../../../assets/cork.png',import.meta.url).href

export function Wall({cards,layout:l,arrange,links,flip,goal,locked,unlock,passed}:Props){
  const surface=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const el=surface.current
    const prevent=(e:WheelEvent)=>{if(!e.ctrlKey)e.preventDefault()}
    el?.addEventListener('wheel',prevent,{passive:false})
    return ()=>el?.removeEventListener('wheel',prevent)
  },[])
  const [drag,set]=useState<Drag>()
  const [active,focus]=useState<number>()
  const [pending,pick]=useState<number>()
  function zoom(value:number,x=50,y=50){
    const z=clamp(Math.round(value*100)/100,.65,2)
    const around=(p:number,axis:number)=>limit(axis-50-(axis-50-p)*z/l.zoom)
    arrange({...l,zoom:z,pan:point(around(l.pan.x,x),around(l.pan.y,y))})
  }
  function move(i:number,p:Point){
    arrange({...l,positions:l.positions.map((a,k)=>k===i?point(clamp(p.x,20,80),clamp(p.y,21,79)):a)})
  }
  function connect(i:number,j:number){
    pick(undefined)
    if(i===j||(locked&&(i===1||j===1)))return
    if(j===4){flip(i);return}
    const pair=[Math.min(i,j),Math.max(i,j)]
    const other=l.pairs.filter(([a,b])=>a!==pair[0]||b!==pair[1])
    arrange({...l,pairs:other.length===l.pairs.length?[...other,pair]:other})
  }
  function local(e:PointerEvent<HTMLDivElement>){
    const b=e.currentTarget.getBoundingClientRect()
    return point((e.clientX-b.left)*100/b.width,(e.clientY-b.top)*100/b.height)
  }
  function begin(e:PointerEvent<HTMLDivElement>){
    if(!e.isPrimary||e.button!==0||!(e.target instanceof Element))return
    const i=Number(e.target.closest('[data-id]')?.getAttribute('data-id')??-1)
    if(pending!==undefined&&i<0){pick(undefined);return}
    if(i===4||locked&&i===1||pending!==undefined)return
    e.currentTarget.setPointerCapture(e.pointerId)
    const start=local(e)
    focus(i)
    set({kind:i<0?'pan':e.target.closest('[data-pin]')?'line':'move',i,start,pos:start,from:l.positions[i]??l.pan})
  }
  function update(e:PointerEvent<HTMLDivElement>){
    if(!drag||!e.isPrimary)return
    const pos=local(e)
    const dx=pos.x-drag.start.x,dy=pos.y-drag.start.y
    set({...drag,pos})
    if(drag.kind==='move')move(drag.i,point(drag.from.x+dx/l.zoom,drag.from.y+dy/l.zoom))
    if(drag.kind==='pan')arrange({...l,pan:point(limit(drag.from.x+dx),limit(drag.from.y+dy))})
  }
  function finish(e:PointerEvent<HTMLDivElement>){
    if(!drag||!e.isPrimary)return
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-id]')
    const j=Number(target?.getAttribute('data-id')??-1)
    const p=local(e)
    const tap=Math.hypot(p.x-drag.start.x,p.y-drag.start.y)<.7
    if(drag.kind==='line'){
      if(j>=0&&j!==drag.i)connect(drag.i,j)
      else if(tap)pick(drag.i)
    }else if(tap&&drag.kind==='move')flip(drag.i)
    set(undefined)
  }
  const pin=(i:number)=>i===4?point(50,50):point(l.positions[i]!.x,l.positions[i]!.y+(i<2?14:-14))
  const edge=(a:number,b:Point,solid:boolean,key:string)=>
    <line key={key} x1={pin(a).x} y1={pin(a).y} x2={b.x} y2={b.y}
      stroke={solid?'#eb3a29':'#ffe1a0'} strokeDasharray={solid?undefined:'7 4'} vectorEffect="non-scaling-stroke" strokeWidth={solid?3.6:2.5}/>
  const inverse=(a:number,p:number)=>(a-50-p)/l.zoom+50
  return <>
    <div className="flex flex-wrap gap-2 items-center text-sm py-2 px-3 border-t border-white/10">
      <button className="btn" onClick={()=>zoom(l.zoom-.15)}>−</button>
      <span className="mono">{Math.round(l.zoom*100)}%</span>
      <button className="btn" onClick={()=>zoom(l.zoom+.15)}>＋</button>
      <button className="btn" onClick={()=>arrange({...l,zoom:1,pan:home.pan})}>全景</button>
      <button className="btn" onClick={()=>{pick(undefined);arrange({...home,pairs:l.pairs})}}>整理卡片</button>
      {pending!==undefined?<button className="btn primary" onClick={()=>pick(undefined)}>选终点 · 取消</button>:<span className="ml-auto text-xs text-[#efbf7b]">红线为依据　虚线为关联</span>}
    </div>
    <div ref={surface} className="relative h-[680px] sm:h-[520px] touch-none select-none overflow-hidden bg-[#211913] cursor-grab"
      onPointerDown={begin} onPointerMove={update} onPointerUp={finish} onLostPointerCapture={()=>set(undefined)}
      onKeyDown={e=>{if(e.key==='Escape')pick(undefined)}}
      onWheel={e=>{if(e.ctrlKey)return;const r=e.currentTarget.getBoundingClientRect();zoom(l.zoom-Math.sign(e.deltaY)*.1,100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height)}}>
      <div className="absolute inset-0 bg-cover bg-center" style={{backgroundImage:'linear-gradient(#080c0d24,#080c0d42),url('+paper+')'}}/>
      <div className="absolute inset-0" style={{transform:'translate('+l.pan.x+'%,'+l.pan.y+'%) scale('+l.zoom+')'}}>
        <svg className="absolute size-full pointer-events-none drop-shadow-md overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
          {links.map(i=>edge(i,pin(4),true,'l'+i))}
          {l.pairs.map(([a,b])=>edge(a!,pin(b!),false,a+'-'+b))}
          {drag?.kind==='line'&&edge(drag.i,point(inverse(drag.pos.x,l.pan.x),inverse(drag.pos.y,l.pan.y)),true,'new')}
        </svg>
        {cards.map(([ref,title,body],i)=>{
          const closed=locked&&i===1
          const p=l.positions[i]!
          const linked=links.includes(i)
          return <div data-id={i} key={ref} style={{left:p.x+'%',top:p.y+'%',rotate:i%3===0?'-1.2deg':'1deg',zIndex:active===i?3:1}}
            className={'absolute -translate-1/2 w-[38%] h-[28%] shadow-[2px_6px_12px_#0008] '+(closed?'bg-[#1b3334] text-[#efbf7b] border border-dashed':'bg-linear-to-br from-[#fff5d9] to-[#dec59d] text-[#281e17]')+(linked?' ring-2 ring-[#ae3323]':'')}>
            <button className="w-full h-full sm:px-3 p-2 text-left cursor-move!" aria-pressed={linked}
              onClick={e=>{if(closed)unlock();else if(pending!==undefined)connect(pending,i);else if(!e.detail)flip(i)}}
              onKeyDown={e=>{if(e.key.startsWith('Arrow')){e.preventDefault();move(i,point(p.x+(e.key==='ArrowLeft'?-2:e.key==='ArrowRight'?2:0),p.y+(e.key==='ArrowUp'?-2:e.key==='ArrowDown'?2:0)))}}}>
              {cards[0]?.[1]==='临时换票'&&<span aria-hidden className="hidden md:block float-left mr-3 w-[32%] aspect-square border-3 border-[#fff7e4] shadow-md -rotate-2 mt-2"
                style={{backgroundImage:'url('+prints+')',backgroundSize:'205% 205%',backgroundPosition:(i%2?'99%':'1%')+' '+(i<2?'1%':'99%')}}/>}
              <span className="block text-xs opacity-80 border-b border-current/20 pb-1">{ref} {linked?' · 已连':''}</span>
              <strong className="block my-1 text-base sm:text-lg font-serif">{closed?'取回记录 →':title}</strong>
              <span className="block text-xs sm:text-[13px] leading-normal">{closed?'点击进入对应工具':body}</span>
            </button>
            {!closed&&<button aria-label={'拉线 '+title} data-pin className={'absolute left-1/2 -translate-x-1/2 size-11 grid place-items-center '+(i<2?'-bottom-[22px]':'-top-[22px]')}
              onClick={e=>{if(pending!==undefined)connect(pending,i);else if(!e.detail)pick(i)}}>
              <i className={'size-5 rounded-full border-2 border-[#67362a] shadow-lg bg-radial-[at_35%_25%] from-white via-30% '+(linked||pending===i?'via-red-500 to-red-950':'via-amber-400 to-amber-950')}/>
            </button>}
          </div>
        })}
        <button data-id="4" className="absolute left-1/2 top-1/2 -translate-1/2 w-[74%] max-w-82 p-3 text-center bg-[#122426] text-[#efbf7b] border-2 border-[#c4955a] rounded-sm shadow-xl"
          onClick={()=>{if(pending!==undefined)connect(pending,4)}}>
          <span className="label">{passed?'已核验':'待证推论'}　/　{links.length} 条线</span>
          <strong className="block mt-1 font-serif text-lg">{goal}</strong>
        </button>
      </div>
    </div>
  </>
}
