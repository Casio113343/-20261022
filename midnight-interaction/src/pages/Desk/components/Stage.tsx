import { useReducer, useState, type PointerEvent } from 'react'
import { advanceStage, openStage, stagePrompt, type TestRoute, type Experiment, type Action } from '../functions/stage'

type Drag = Readonly<{ id: number; origin: number; scale: number; delta: number }>
type ExhibitProps = Readonly<{ trial: Experiment; act: (action: Action) => void }>
type StageProps = Readonly<{ onPin: (routes:readonly TestRoute[]) => void; pinned: boolean }>

function Theatre() {
  return <>
    <defs>
      <radialGradient id="theatre-light" cy="32%" r="60%">
        <stop stopColor="#3a5e5e" /><stop offset="1" stopColor="#09191c" />
      </radialGradient>
      <linearGradient id="theatre-drape">
        <stop stopColor="#461e23" /><stop offset=".6" stopColor="#923e37" /><stop offset="1" stopColor="#4f2427" />
      </linearGradient>
      <linearGradient id="theatre-brass" x2="0" y2="1">
        <stop stopColor="#ffe4a8" /><stop offset=".65" stopColor="#eab773" /><stop offset="1" stopColor="#ab7345" />
      </linearGradient>
      <linearGradient id="theatre-glass" x1="0" y1="1" x2="1" y2="0">
        <stop stopColor="#91c7c0" stopOpacity=".14" /><stop offset=".65" stopColor="#a9f0e0" stopOpacity=".03" />
        <stop offset=".65" stopColor="#d8ffef" stopOpacity=".18" /><stop offset="1" stopColor="#b8ffef" stopOpacity=".05" />
      </linearGradient>
      <pattern id="theatre-grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M0 20V0H20" stroke="#acf3db" strokeOpacity=".1" fill="none" />
      </pattern>
      <pattern id="theatre-hatch" width="10" height="10" patternUnits="userSpaceOnUse">
        <path d="M0 10L10 0" stroke="#597878" />
      </pattern>
      <g id="theatre-wing">
        <path fill="#451e23" d="M0 0H211Q180 107 62 150Q90 258 103 405H0Z" />
        {[0, 1, 2, 3, 4].map(i => (
          <path key={i} fill="url(#theatre-drape)"
            d={'M' + i*42 + ' 0h43Q' + (62+i*30) + ' 110 ' + (i+1)*12 + ' 148L' + (i+1)*20 + ' 405H' + i*20 + 'L' + i*12 + ' 151Q' + (30+i*27) + ' 98 ' + i*42 + ' 0Z'} />
        ))}
        <path d="M0 158Q158 150 211 0M0 153Q156 145 204 0" fill="none" stroke="#d29b63" strokeWidth="2" />
        <path d="M60 146q12 4 17 27" fill="none" stroke="#f2c87e" strokeWidth="3" />
        <path d="M77 167l-3 22 16-5-13-17" fill="#dfad68" />
      </g>
    </defs>
    <rect width="740" height="420" fill="url(#theatre-light)" />
    <rect width="740" height="420" fill="url(#theatre-grid)" />
    <path fill="#dfc38b" opacity=".065" d="M255 0H296L573 345H263ZM444 0H485L477 345H167Z" />
    <use href="#theatre-wing" /><use href="#theatre-wing" transform="translate(740) scale(-1 1)" />
  </>
}

function Actor() {
  return <g fill="#0e2024" stroke="#d0e8cf" strokeWidth="1.5" strokeLinejoin="round">
    <ellipse cx="0" cy="-2" rx="32" ry="4" stroke="none" opacity=".45" />
    <path d="M-12-49l-2 43-8 3v3h17l4-44L6 0h17v-3l-9-3-2-44Z" />
    <path d="M-5-94l-13 6-9 41 6 2 8-27-3 34 16-9 16 9-3-34 9 27 6-2-10-41-14-6Z" />
    <path d="M-7-94L0-70 7-94Z" fill="#edd6ac" stroke="none" />
    <path d="M-5-91L5-86v-6l-10 6Z" stroke="#c65d50" />
    <path d="M-8-109q-3-13 11-12t6 15l-5 9h-9Z" fill="#e8c8a0" />
    <path d="M-8-101q-10-20 5-21 10-4 15 8l-5-2-9 6-6-1Z" strokeWidth=".8" />
  </g>
}

function LowerLevel() {
  return <g>
    <path d="M0 196H740V420H0Z" fill="#0b1e24" />
    <path d="M0 196H740V420H0Z" fill="url(#theatre-grid)" />
    <path d="M0 196H265V218H0ZM475 196H740V218H475ZM0 355H740V376H0Z" fill="url(#theatre-hatch)" stroke="#79988e" />
    <path d="M265 212V355M475 212V355" stroke="#8ed3c7" strokeDasharray="5 6" />
    <path d="M22 342V236H206V342" fill="#142e31" stroke="#40595a" />
    <path d="M32 355V247H192V355" fill="#0a1a1c" />
    <path d="M32 277H56V288H80V299H104V310H128V321H152V332H176V343H200V355" stroke="#74998d" strokeWidth="3" fill="none" />
    <path d="M32 257L205 337M206 338V355" fill="none" stroke="#d2b17f" />
    <path d="M478 340H685l-9-6m9 6-9 6" stroke="#8ad5bc" strokeWidth="2" fill="none" />
    <g fill="#e8e9d6" fontSize="16" textAnchor="middle">
      <text x="112" y="402">内部侧梯</text>
      <text x="370" y="402">下层停靠点</text>
      <text x="614" y="402">返场道</text>
    </g>
  </g>
}

function Exhibit({ trial, act }: ExhibitProps) {
  const [drag, setDrag] = useState<Drag>()
  const { step } = trial
  const below = step.at === 'lower'
  const side = step.at !== 'front' && step.at !== 'seal'
  const away = (step.at === 'returned' || step.at === 'lower') && step.route === 'leave'
  const canDrag = step.at === 'upper' || (below && !!step.route)
  const origin = below ? 355 : 196
  const height = Math.max(196, Math.min(355, origin + (drag?.delta ?? 0)))
  function start(event: PointerEvent<SVGGElement>) {
    if (!canDrag || !event.isPrimary || event.button !== 0) return
    const scale = event.currentTarget.getScreenCTM()?.d
    if (!scale) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag({ id: event.pointerId, origin: event.clientY, scale, delta: 0 })
  }
  function finish(event: PointerEvent<SVGGElement>) {
    if (!drag || event.pointerId !== drag.id) return
    const distance = (event.clientY - drag.origin) / drag.scale
    setDrag(undefined)
    if (distance * (below ? -1 : 1) > 79) act(below ? 'raise' : 'lower')
  }
  return <svg viewBox="0 0 740 420" className="block w-full select-none" aria-label={side ? '透明箱和台下通道的侧剖示意' : '透明箱及正门铅封正视示意'}>
    <Theatre />
    {side ? <LowerLevel /> : <g>
      <path fill="#382d26" d="M0 322L740 322V420H0Z" />
      {Array.from({length:21}, (_, n) => <path key={n} d={'M' + n*37 + ' 322L' + (n*60-230) + ' 420'} stroke="#725445" />)}
      <ellipse fill="#f3c18a" opacity=".12" cx="370" cy="346" rx="260" ry="39" />
      <path d="M0 398H740" stroke="#a7804b" strokeWidth="6" />
    </g>}
    <g transform={side ? undefined : 'translate(370 339) scale(1.65) translate(-370 -196)'}>
      <path d="M265 196V48H475V196" fill="url(#theatre-glass)" stroke="#b5d7cf" strokeWidth="3" />
      <path d="M273 193V56H467V193M440 56V193" fill="none" stroke="#a9e9d5" />
      <path d="M257 47h226M263 41h214" stroke="#c4a16f" strokeWidth="3" />
      <path d="M265 167Q282 171 291 167T324 167V193H265Z" fill="#df5944" fillOpacity=".32" />
      <path d="M263 181Q370 164 476 182V196H263Z" fill="#be4d40" fillOpacity=".35" />
      <path d="M288 90L309 67M287 105L321 68" stroke="#e0fff3" strokeWidth="2" opacity=".52" />
      <rect x="262" y="68" width="9" height="18" fill="#ccad7c" />
      <rect x="262" y="158" width="9" height="18" fill="#ccad7c" />
      <g transform={'translate(' + (away ? 594 : 370) + ' ' + (away ? 355 : height) + ')'}>
        <Actor />
      </g>
      <g transform="translate(440 123)" onClick={() => act('inspect')} className={side ? '' : 'cursor-pointer'}>
        <rect x="-22" y="-9" width="44" height="18" rx="2" fill="#eee0b9" />
        <circle r="14" fill="#ac352b" stroke="#fb9479" />
        <text y="4" textAnchor="middle" fill="white" fontSize="11" fontWeight="700">09</text>
        {!side && <circle r="23" fill="transparent" stroke={step.at === 'seal' ? '#8ad5bc' : '#efbf7b'} strokeDasharray="3 3" />}
      </g>
      <g transform={'translate(0 ' + height + ')'} className={canDrag ? 'cursor-ns-resize touch-none' : ''}
        onPointerDown={start} onPointerUp={finish}
        onPointerMove={event => {
          if (drag && drag.id === event.pointerId) setDrag({ ...drag, delta: (event.clientY - drag.origin) / drag.scale })
        }}
        onLostPointerCapture={() => setDrag(undefined)} onPointerCancel={() => setDrag(undefined)}>
        <rect x="265" width="210" height="14" fill="url(#theatre-brass)" stroke="#edd6ac" />
        {[276, 296, 444, 464].map(x => <circle key={x} cx={x} cy="7" r="3" fill="#785838" />)}
        {side && <g>
          <rect x="329" y="-5" width="82" height="24" rx="5" fill="#efbf7b" stroke="#715233" strokeWidth="2" />
          <path d="M352 4H388M352 10H388" stroke="#805d3a" strokeWidth="2" />
          <rect x="255" y="-16" width="230" height="48" fill="transparent" />
        </g>}
      </g>
    </g>
    <g fontSize="17" fill="#f4ecdb">
      {side ? <>
        <path d="M459 125L518 94H613M238 124H159L138 145" fill="none" stroke="#e7c68e" />
        <text x="520" y="84">09 号封条</text>
        <text x="106" y="168">舞台层</text>
        {canDrag && <path d={below ? 'M235 340V237l-7 8m7-8 7 8' : 'M235 237V340l-7-8m7 8 7-8'} fill="none" stroke="#efbf7b" strokeWidth="2" />}
      </> : <>
        <path d="M526 219L564 175H666" fill="none" stroke="#efbf7b" />
        <text x="564" y="163" fill="#efbf7b">{step.at === 'seal' ? '铅封完整' : '检查铅封'}</text>
      </>}
    </g>
  </svg>
}

export function Stage({ onPin, pinned }: StageProps) {
  const [trial, act] = useReducer(advanceStage, openStage())
  const { step, results } = trial
  const [title, prompt] = stagePrompt(trial)
  const side = step.at !== 'front' && step.at !== 'seal'
  const complete = results.length === 2
  return <div className="grid w-full items-stretch gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
    <section className="panel flex min-w-0 flex-col overflow-hidden">
      <header className="flex min-h-14 items-center justify-between gap-2 px-4 py-2 text-sm">
        <span><span className="mono mr-3 text-[#efbf7b]">B2</span>回声礼堂 · {side ? '侧剖图' : '正视图'}</span>
        {side ? <button className="btn" onClick={() => act('front')}>回看正面</button>
          : <span className="label">结构复原</span>}
      </header>
      <div className="flex flex-1 items-center bg-[#0a1d20]">
        <Exhibit trial={trial} act={act} />
      </div>
      <p className="px-4 py-3 text-sm text-[#a8beb6]">{side ? '运行纸带记录了一次下降和复位。底板按程序运行，不检测重量。' : '正面玻璃有两层。道具查验记录显示，红色液体只在夹层内。'}</p>
    </section>
    <section className="panel flex flex-col gap-4 p-5">
      <div aria-live="polite">
        <div className="label">机关实验</div>
        <h3 className="mt-3 text-lg font-bold text-[#f4ecdb]">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-[#a8beb6]">{prompt}</p>
      </div>
      {step.at === 'front' && <button className="btn primary" onClick={() => act('inspect')}>检查 09 号铅封</button>}
      {step.at === 'seal' && <button className="btn primary" onClick={() => act('section')}>翻到侧剖图</button>}
      {step.at === 'upper' && <button className="btn primary" onClick={() => act('lower')}>下降底板</button>}
      {step.at === 'lower' && <>
        <div className="grid grid-cols-2 gap-2">
          <button className="btn" aria-pressed={step.route === 'leave'} onClick={() => act('leave')}>{step.route === 'leave' ? '✓ ' : ''}走入返场道</button>
          <button className="btn" aria-pressed={step.route === 'stay'} onClick={() => act('stay')}>{step.route === 'stay' ? '✓ ' : ''}留在板上</button>
        </div>
        <button className="btn primary" disabled={!step.route} onClick={() => act('raise')}>升回底板</button>
      </>}
      {step.at === 'returned' && <button className={complete ? 'btn' : 'btn primary'} onClick={() => act('retry')}>再试一次</button>}
      <div className="mt-auto border-t border-white/15 pt-4">
        <div className="mb-3 flex items-center justify-between text-sm text-[#a8beb6]">实验记录<span className="mono">{results.length} / 2</span></div>
        {(['leave', 'stay'] as const).map(route => (
          <div key={route} className="flex items-center justify-between py-2 text-sm">
            <span>{route === 'leave' ? '走入返场道' : '留在板上'}</span>
            {results.includes(route) ? <span className="text-[#8ad5bc]">{route === 'leave' ? '空箱复位' : '随板返回'}</span> : <span className="text-[#a8beb6]">待实验</span>}
          </div>
        ))}
      </div>
      <button className={complete || pinned ? 'btn primary' : 'btn'} disabled={!complete && !pinned} onClick={()=>onPin(results)}>
        {pinned ? '回到白板' : '把实验记录钉上白板'}
      </button>
    </section>
  </div>
}
