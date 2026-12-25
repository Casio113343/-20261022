import {useState,useEffect,useRef,type PointerEvent} from 'react'
import {FilmStills} from './FilmStills'
import {compare} from '../../../apis/board/compare'
import {contact,fps,inspect,lastOrigin,lowerCount,lowerLights,timecode,upperCount,upperLights,type Report} from '../functions/frames'

type Props=Readonly<{active:boolean;pinned:boolean;onPin:(origin:number)=>void;userToken?:string}>
const clamp=(value:number,last:number)=>Math.min(last,Math.max(0,Math.round(value)))
const pos=(frame:number)=>frame*100/upperCount+'%'
const last=upperCount-1

export function Timeline({active,pinned,onPin,userToken}:Props){
  const [origin,setOrigin]=useState((pinned?20:5)*fps)
  const [time,seek]=useState(origin+contact)
  const [playing,play]=useState(false)
  const [speed,rate]=useState(1)
  const [ready,setReady]=useState(false)
  const [report,setReport]=useState<Report>()
  const [error,fail]=useState('')
  const [busy,pending]=useState(false)
  const revision=useRef(0)
  const drag=useRef<Readonly<{x:number;start:number;width:number}>|undefined>(undefined)
  const aligned=report?.canonical!=null&&report.canonical===origin
  function jump(n:number){
    play(false)
    seek(clamp(n,last))
  }
  function shift(n:number){
    const next=clamp(n,lastOrigin)
    if(next!==origin){
      revision.current++
      pending(false)
      setReport(undefined)
      fail('')
      setOrigin(next)
    }
    jump(next+contact)
  }
  function toggle(){
    if(time===last)seek(0)
    play(!playing)
  }
  useEffect(()=>{
    if(!active){play(false);return}
    if(!playing)return
    const start=performance.now()
    const tick=(now:number)=>{
      const f=clamp(time+Math.floor((now-start)*fps*speed/1000),last)
      seek(f)
      if(f===last)play(false)
      else loop=requestAnimationFrame(tick)
    }
    let loop=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(loop)
  },[active,playing,speed])
  useEffect(()=>{
    if(!active)return
    function key(e:KeyboardEvent){
      if(e.target instanceof Element&&e.target.closest('input,select,textarea'))return
      if(e.code==='Space'&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();toggle()}
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault()
        const delta=e.key==='ArrowLeft'?-1:1
        if(e.shiftKey)shift(origin+delta)
        else jump(time+delta)
      }
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  })
  async function submit(){
    play(false)
    const current=++revision.current
    pending(true)
    fail('')
    try{
      const r=userToken?await compare(userToken,origin):inspect(origin)
      if(current!==revision.current)return
      setReport(r)
      const fixed=r.canonical??origin
      setOrigin(fixed)
      jump(fixed+contact)
    }catch{
      if(current===revision.current)fail('比对服务暂不可用，保留试排，请重试。')
    }finally{if(current===revision.current)pending(false)}
  }
  function grab(e:PointerEvent<HTMLButtonElement>){
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current={x:e.clientX,start:origin,width:e.currentTarget.getBoundingClientRect().width}
    play(false)
  }
  const filmPercent=lowerCount/upperCount*100+'%'
  const conflict=report?.rows.find(r=>Math.abs(r.delta)>1)
  return <section className="panel p-3 sm:p-4 space-y-3 bg-linear-to-b from-[#242b29] to-[#101b1e]">
    <header className="flex flex-wrap items-baseline justify-between gap-1 text-sm">
      <h2 className="font-serif text-lg text-[#efbf7b]">双轨校时　<span className="label">C2　/　回执灯</span></h2>
      <span className="text-[#bfcbc7]">同一开关，两处灯带。拖动青色胶片，核对三次亮灯起点。</span>
      <span className="label">情境重现 · 25 FPS · 秒:帧</span>
    </header>
    <FilmStills time={time} origin={origin} ready={setReady}/>
    <div className="flex flex-wrap gap-2 items-center">
      <button className="btn primary min-w-25" disabled={busy} onClick={toggle}>{playing?'Ⅱ 暂停':'▶ 同步播放'}</button>
      <button className="btn" disabled={time===0} onClick={()=>jump(time-1)}>上一帧</button>
      <button className="btn" disabled={time===last} onClick={()=>jump(time+1)}>下一帧</button>
      <select aria-label="播放速度" className="bg-[#192529] border border-white/25 p-2 rounded text-sm" value={speed} onChange={e=>rate(Number(e.target.value))}>
        {[.25,.5,1,2].map(n=><option key={n} value={n}>{n} ×</option>)}
      </select>
      <button className="btn" onClick={()=>jump(origin+contact)}>定位击打帧</button>
      <span className="ml-auto text-xs text-[#b2c7c1]">{pinned?'白板已留存快照 · ':''}{aligned?'已对齐':playing?'同步预览':'试排中'}　U {timecode(time)}</span>
    </div>
    <div className="relative h-35 mx-3 select-none text-xs mono">
      {Array.from({length:36},(_,i)=><div key={i} className="absolute inset-y-0 w-px bg-white/10" style={{left:pos(i*fps)}}><span className="absolute -translate-x-1/2 text-[#a8beb6]">{i%5===0?i:''}</span></div>)}
      <div className="absolute top-5 h-10 w-full rounded bg-[#44372a] border-y border-[#b89157]">
        {upperLights.map(f=><button key={f} aria-label={'台上亮灯 '+f/fps+' 秒'} onClick={()=>jump(f)} className="absolute top-0 h-full -translate-x-1/2 text-[#ffcf88] px-1" style={{left:pos(f)}}><i className="absolute h-2 w-[2px] bg-current top-0 left-1/2"/>{f/fps}</button>)}
      </div>
      <button aria-label="移动下层胶片" className="absolute top-17 h-10 touch-none cursor-grab! rounded border-y border-[#8ad5bc] bg-[#1e544d] text-[#b0f8d9] active:cursor-grabbing!"
        style={{left:pos(origin),width:filmPercent}} onPointerDown={grab} onLostPointerCapture={()=>{drag.current=undefined}}
        onPointerMove={e=>{const d=drag.current;if(d)shift(d.start+(e.clientX-d.x)*lowerCount/d.width)}}>
        {lowerLights.map(f=><span key={f} className="absolute top-0 flex h-full -translate-x-1/2 items-center" style={{left:f*100/lowerCount+'%'}}><i className="absolute h-2 w-[2px] bg-current top-0 left-1/2"/>{f/fps}</span>)}
      </button>
      <div className="pointer-events-none absolute inset-y-3 w-px bg-white shadow" style={{left:pos(time)}}/>
      <input type="range" aria-label="上层播放头" className="absolute inset-x-0 bottom-0 w-full accent-[#efbf7b]" value={time} max={last} onChange={e=>jump(Number(e.target.value))}/>
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-[#8ad5bc]">L 起点　<span className="mono">{timecode(origin)}</span></span>
      {[-25,-1,1,25].map(n=><button className="btn" key={n} disabled={origin+n<0||origin+n>lastOrigin} onClick={()=>shift(origin+n)}>{n<0?'−':'+'}1 {Math.abs(n)===25?'秒':'帧'}</button>)}
      <input type="range" aria-label="下层胶片起点" max={lastOrigin} value={origin} onChange={e=>shift(Number(e.target.value))} className="accent-[#8ad5bc] min-w-24 flex-1"/>
      <button className="btn primary" disabled={busy||!ready&&!playing} onClick={submit}>{busy?'比对中…':'提交比对'}</button>
      {aligned&&<button className="btn" disabled={!ready||playing||time!==origin+contact} onClick={()=>onPin(origin/fps)} title="请停在击打帧再回钉">钉回白板</button>}
    </div>
    <div role="status" className="text-sm text-[#eacfa6]">{error||(aligned?(report?.origin!==origin?'已按一帧容差归位。':'')+'三闪吻合，击打在台上 +24 秒。定位击打帧即可回钉。':conflict?'试排不符。下层 '+timecode(conflict.local)+' 对应 '+timecode(conflict.projected)+'，上层最近亮灯在 '+timecode(conflict.nearest)+'。':'白线逐帧查画面，青轨只改相对位置。方向键逐帧，按住 Shift 调下轨。')}</div>
    {report&&<div className="grid gap-2 sm:grid-cols-3">
      {report.rows.map((r,i)=><button key={r.local} className="btn text-left mono" onClick={()=>jump(origin+r.local)}>第 {i+1} 闪　{timecode(r.projected)} → {timecode(r.nearest)}　<span className={Math.abs(r.delta)>1?'text-[#ffad8f]':'text-[#8ad5bc]'}>{r.delta>0?'+':''}{r.delta} 帧</span></button>)}
    </div>}
  </section>
}
