import {useEffect,useRef,useState} from 'react'
import {facesAt} from '../functions/timing'
import {contact,fps,lowerCount,lit,upperLights,lowerLights,timecode} from '../functions/frames'

const sources=[new URL('../../../assets/upper.webm',import.meta.url).href,new URL('../../../assets/lower.webm',import.meta.url).href] as const
type Frame=Readonly<{time:number;origin:number}>
type Props=Frame & Readonly<{ready:(value:boolean)=>void}>

// 一对解码器共用一个请求。只有两侧均完成定位才在同一绘制周期更新屏幕。
function seek(v:HTMLVideoElement,n:number):Promise<void>{
  const target=(n+.5)/fps
  if(!v.seeking&&v.readyState>=2&&Math.abs(v.currentTime-target)<.001)return Promise.resolve()
  return new Promise((resolve,reject)=>{
    const clear=()=>{clearTimeout(timer);v.onseeked=null;v.onerror=null}
    const fail=()=>{clear();reject(Error('无法定位录像'))}
    const timer=setTimeout(fail,5000)
    v.onerror=fail
    v.onseeked=()=>{clear();resolve()}
    v.currentTime=target
  })
}
export function FilmStills({time,origin,ready}:Props){
  const upper=useRef<HTMLCanvasElement>(null),lower=useRef<HTMLCanvasElement>(null)
  const request=useRef<((next:Frame)=>void)|undefined>(undefined)
  const [shown,show]=useState<Frame>()
  const [failure,fail]=useState(false)
  const [attempt,retry]=useState(0)
  useEffect(()=>{
    let active=true,busy=false,waiting:Frame|undefined
    const videos=sources.map(src=>{
      const v=document.createElement('video')
      v.muted=true;v.preload='auto';v.playsInline=true;v.src=src
      return v
    })
    function reject(){
      if(active){fail(true);ready(false)}
    }
    function next(){
      if(busy||!waiting||!active||videos.some(v=>!v.readyState))return
      busy=true
      const frame=waiting
      waiting=undefined
      const local=frame.time-frame.origin
      const valid=local>=0&&local<lowerCount
      Promise.all([seek(videos[0]!,frame.time),valid?seek(videos[1]!,local):Promise.resolve()]).then(()=>{
        if(!active)return
        if(!waiting||waiting.origin===frame.origin){
          upper.current?.getContext('2d')?.drawImage(videos[0]!,0,0)
          const ctx=lower.current?.getContext('2d')
          if(valid)ctx?.drawImage(videos[1]!,0,0)
          else ctx?.clearRect(0,0,800,400)
          show(frame)
          if(!waiting)ready(true)
        }
        busy=false;next()
      }).catch(reject)
    }
    videos.forEach(v=>{v.onloadeddata=next;v.onerror=reject})
    request.current=frame=>{waiting=frame;next()}
    return ()=>{
      active=false;request.current=undefined
      videos.forEach(v=>{v.onloadeddata=null;v.onerror=null;v.removeAttribute('src');v.load()})
    }
  },[attempt,ready])
  useEffect(()=>{ready(false);request.current?.({time,origin})},[time,origin,ready,attempt])
  const u=shown?.time??0,l=u-(shown?.origin??origin)
  const valid=l>=0&&l<lowerCount
  const faces=lit(upperLights,u)?facesAt(Math.floor(u/fps)):[]
  return <>
    {failure&&<button className="btn" onClick={()=>{fail(false);retry(i=>i+1)}}>录像无法读取 · 重试加载</button>}
    <div className="grid gap-3 sm:grid-cols-2">
      {[true,false].map(top=>{
        const n=top?u:l
        const light=lit(top?upperLights:lowerLights,n)
        return <figure key={String(top)} className="rounded-md border border-[#896b48] bg-[#101516] p-2 shadow-inner">
          <figcaption className={'flex justify-between px-1 pb-2 text-sm '+(top?'text-[#efbf7b]':'text-[#8ad5bc]')}>
            <b>{top?'U　台上 · 校报':'L　台下 · 检修'}</b>
            <span className="mono">{light?'● 亮灯　':''}{shown&&(top||valid)?timecode(n):'--:--'}</span>
          </figcaption>
          <div className="relative rounded overflow-hidden bg-black">
            <canvas className="w-full" width={800} height={400} ref={top?upper:lower} aria-label={top?'台上录像':'台下录像'}/>
            {(!shown||failure||!top&&!valid)&&<div className="absolute inset-0 grid place-items-center bg-[#111b1d] text-sm">{failure?'加载失败':!shown?'正在装入录像…':'下层片段外 · 无记录'}</div>}
          </div>
          <p className="px-1 pt-2 text-sm text-[#e9ddc7]">{!shown||failure?'待查验':top?(faces.length?'辨认到 '+faces.join('、'):u<200?'玻璃箱内 · 留意号码变化':'暗场 · 无法辨认面孔'):!valid?'将白线移入青色片段':l===contact?'击打当帧 · 横梁遮住面孔':l<contact?'另一人正靠近沈砚':'沈砚倒回底板'}</p>
        </figure>
      })}
    </div>
  </>
}
