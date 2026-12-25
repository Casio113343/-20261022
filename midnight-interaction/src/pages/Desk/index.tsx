import {useState} from 'react'
import {Board} from './components/Board'
import {Stage} from './components/Stage'
import {Timeline} from './components/Timeline'
import {useBoard} from './hooks/useBoard'
import {type Topic} from './functions/proof'

export function Desk({online}:{readonly online:boolean}){
  const [tab,go]=useState(0)
  const [q,select]=useState<Topic>(0)
  const {draft,setDraft,session,error,loading,dirty,again}=useBoard(online)
  const {notes,layouts,routes}=draft
  const offset=draft.offset??undefined
  const stage=routes.length===2
  if(loading)return <p className="p-10">正在调取案卷…</p>
  if(online&&!session)return <div className="p-10">{error} <button className="btn" onClick={again}>重试</button></div>
  const back=(topic:Topic)=>{select(topic);go(0)}
  return <main className="max-w-[1240px] mx-auto px-3 sm:px-6 pb-8">
    <header className="flex flex-wrap items-center justify-between gap-3 py-5 border-b border-white/20">
      <div className="flex items-center gap-3"><div className="border rounded-full text-[#efbf7b] border-current p-2 mono">00</div><h1 className="font-serif text-xl font-bold tracking-[.25em]">零点证词</h1></div>
      <nav className="flex gap-2">{['推理白板','舞台机关','双轨校时'].map((name,i)=><button key={name} className={'btn '+(tab===i?'primary':'')} onClick={()=>go(i)}>{name}</button>)}</nav>
    </header>
    <div className="flex flex-wrap items-baseline justify-between gap-2 py-5">
      <h2 className="text-2xl font-bold"><span className="mono text-sm text-[#efbf7b]">CASE 01　</span>请在零点鼓掌</h2>
      <span className="label">回声礼堂　/　{!online?'离线预览 · 刷新重置':error?<button className="btn" onClick={again}>{error} · 重试</button>:dirty?'正在保存与核验…':'已保存 · v'+session?.record.revision}</span>
    </div>
    <div hidden={tab!==0}><Board {...{q,select,stage,offset,go,notes}} online={online} server={dirty?undefined:session?.record} layout={layouts[q]!}
      arrange={l=>setDraft(old=>({...old,layouts:old.layouts.map((a,i)=>q===i?l:a)}))}
      edit={value=>setDraft(old=>({...old,notes:old.notes.map((n,i)=>i===q?value:n)}))}/></div>
    <div hidden={tab!==1}><Stage pinned={stage} onPin={r=>{if(!stage)setDraft(old=>({...old,routes:r}));back(1)}}/></div>
    <div hidden={tab!==2}><Timeline userToken={session?.key} active={tab===2} pinned={offset!==undefined} onPin={value=>{setDraft(old=>({...old,offset:value}));back(2)}}/></div>
  </main>
}
