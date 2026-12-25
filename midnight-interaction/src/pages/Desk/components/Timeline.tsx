import {useState, useEffect, type PointerEvent} from 'react'
import {FilmStills} from './FilmStills'
import {upperFlashes, lowerFlashes, compareTracks, clampSecond} from '../functions/timing'

type Props = Readonly<{active:boolean; pinned:boolean; onPin:(origin:number)=>void}>

export function Timeline({active,pinned,onPin}:Props) {
  const [origin,setOrigin]=useState(5)
  const [time,seek]=useState(9)
  const [playing,play]=useState(false)
  const [checked,check]=useState(false)
  const [drag,start]=useState<Readonly<{x:number; initial:number; width:number}>>()
  const result=checked ? compareTracks(origin) : undefined
  useEffect(()=>{
    if(!playing || !active) return
    const id=window.setInterval(()=>seek(t=>Math.min(t+1,35)),650)
    return ()=>window.clearInterval(id)
  },[playing,active])
  useEffect(()=>{ if(time===35 || !active) play(false) },[time,active])
  function shift(next:number) {
    const value=clampSecond(next,25)
    if(value!==origin) check(false)
    setOrigin(value)
    seek(value+4)
    play(false)
  }
  function grab(e:PointerEvent<HTMLButtonElement>){
    e.currentTarget.setPointerCapture(e.pointerId)
    start({x:e.clientX,initial:origin,width:e.currentTarget.getBoundingClientRect().width})
  }
  return <section className="panel space-y-4 p-4">
    <div className="flex flex-wrap justify-between gap-2 text-sm"><b>校报与检修原片 · 关键帧示意</b><span className="text-[#a8beb6]">同一开关控制两处灯带。尝试让每次亮灯都对上。</span></div>
    <FilmStills origin={origin} time={time}/>
    <div className="flex flex-wrap items-center gap-2">
      <button className="btn" onClick={()=>{if(time===35)seek(0);play(!playing)}}>{playing?'暂停':'逐秒预览'}</button>
      <button className="btn" onClick={()=>{play(false);seek(origin+4)}}>定位击打帧</button>
      <span className="label">{result?.kind==='match'?'已核准':'试排中 · 未校准'} {pinned?' · 已保存独立核验快照':''}</span>
    </div>
    <div className="relative mx-3 h-39 select-none text-xs">
      {Array.from({length:36},(_,i)=><div key={i} className="absolute inset-y-0 w-px bg-white/10" style={{left:i/35*100+'%'}}><span className="absolute -translate-x-1/2 text-[#a8beb6]">{i%5===0?i:''}</span></div>)}
      <div className="absolute inset-x-0 top-6 h-11 bg-[#453b31]">
        {upperFlashes.map(t=><button key={t} onClick={()=>{play(false);seek(t)}} className="absolute h-full -translate-x-1/2 border-l-2 border-[#efbf7b] pl-1 text-[#efbf7b]" style={{left:t/35*100+'%'}}>{t}</button>)}
      </div>
      <button aria-label="移动下层胶片" className="absolute top-20 h-11 w-[28.57142857%] touch-none cursor-grab! rounded border border-[#8ad5bc] bg-[#1e544d] text-[#b0f8d9] active:cursor-grabbing!" style={{left:origin/35*100+'%'}}
        onPointerDown={grab} onLostPointerCapture={()=>start(undefined)}
        onPointerMove={e=>{if(drag)shift(drag.initial+(e.clientX-drag.x)*10/drag.width)}}
        onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')shift(origin+(e.key==='ArrowRight'?1:-1))}}>
        {lowerFlashes.map(t=><span key={t} className="absolute top-0 flex h-full -translate-x-1/2 items-center border-l-2 pl-1" style={{left:t*10+'%'}}>{t}</span>)}
      </button>
      <div className="pointer-events-none absolute inset-y-4 w-px bg-white" style={{left:time/35*100+'%'}}/>
      <input type="range" aria-label="上层播放头" className="absolute inset-x-0 bottom-0 w-full accent-[#efbf7b]" value={time} max={35} onChange={e=>{play(false);seek(Number(e.target.value))}}/>
    </div>
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm">拖青色胶片 / 微调起点</span>
      <button className="btn" disabled={!origin} onClick={()=>shift(origin-1)}>−1 秒</button>
      <input className="w-32 accent-[#8ad5bc]" type="range" aria-label="下层胶片起点" max={25} value={origin} onChange={e=>shift(Number(e.target.value))}/>
      <span className="mono">+{origin}s</span>
      <button className="btn" disabled={origin===25} onClick={()=>shift(origin+1)}>+1 秒</button>
      <button className="btn primary ml-auto" onClick={()=>{play(false);seek(origin+4);check(true)}}>提交比对</button>
      {result?.kind==='match'&&<button className="btn" onClick={()=>onPin(origin)}>钉回白板</button>}
    </div>
    <p role="status" className="text-sm text-[#f4d3a8]">{!result?'上排按零点计时，下排从检修机开录算起。白线只控制预览。':result.kind==='match'?'三闪吻合。台下第 4 秒与台上 +'+result.strike+' 秒是同一瞬间。':'台下第 '+result.local+' 秒对应台上 +'+result.projected+' 秒，此时未亮。最近的一闪在 +'+result.closest+' 秒，相差 '+Math.abs(result.closest-result.projected)+' 秒。'}</p>
  </section>
}
