import {useState} from 'react'
import {Board} from './components/Board'
import {Stage} from './components/Stage'
import {Timeline} from './components/Timeline'
import {empty,type Topic,type Theory} from './functions/proof'

export function Desk(){
  const [tab,go]=useState(0)
  const [q,select]=useState<Topic>(0)
  const [stage,record]=useState(false)
  const [offset,pin]=useState<number>()
  const [notes,write]=useState<readonly Theory[]>([empty,empty,empty])
  const back=(topic:Topic)=>{select(topic);go(0)}
  return <main className="max-w-[1240px] mx-auto px-3 sm:px-6 pb-8">
    <header className="flex flex-wrap items-center justify-between gap-3 py-5 border-b border-white/20">
      <div className="flex items-center gap-3"><div className="border rounded-full text-[#efbf7b] border-current p-2 mono">00</div><h1 className="font-serif text-xl font-bold tracking-[.25em]">零点证词</h1></div>
      <nav className="flex gap-2">{['推理白板','舞台机关','双轨校时'].map((name,i)=><button key={name} className={'btn '+(tab===i?'primary':'')} onClick={()=>go(i)}>{name}</button>)}</nav>
    </header>
    <div className="flex flex-wrap items-baseline justify-between gap-2 py-5">
      <h2 className="text-2xl font-bold"><span className="mono text-sm text-[#efbf7b]">CASE 01　</span>请在零点鼓掌</h2>
      <span className="label">回声礼堂　/　离线交互样机 · 刷新重置</span>
    </div>
    <div hidden={tab!==0}><Board {...{q,select,stage,offset,go,notes}} edit={value=>write(old=>old.map((n,i)=>i===q?value:n))}/></div>
    <div hidden={tab!==1}><Stage pinned={stage} onPin={()=>{record(true);back(1)}}/></div>
    <div hidden={tab!==2}><Timeline active={tab===2} pinned={offset!==undefined} onPin={value=>{pin(value);back(2)}}/></div>
  </main>
}
