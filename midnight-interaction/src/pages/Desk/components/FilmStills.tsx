import { facesAt, lowerFlashes, lowerLength, strikeFrame, witnesses } from '../functions/timing'

type StillProps = Readonly<{ second: number }>

function StageImage({ second }: StillProps) {
  const faces = facesAt(second)
  const curtain = second >= 8
  return (
    <svg viewBox="0 0 540 151" aria-hidden="true" className="w-full">
      <defs>
        <linearGradient id="stageFold">
          <stop stopColor="#381c22" /><stop offset=".4" stopColor="#8d413d" /><stop offset="1" stopColor="#241b20" />
        </linearGradient>
        <linearGradient id="stageFlash" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#fbd596" stopOpacity=".45" /><stop offset="1" stopColor="#edc183" stopOpacity=".07" />
        </linearGradient>
      </defs>
      <rect width="540" height="151" fill="#101819" />
      {Array.from({length: 36}, (_, i) =>
        <rect key={i} x={15*i} y="0" width="15" height="151" opacity={i < 5 || i > 30 ? .85 : .24} fill="url(#stageFold)" />)}
      <path d="M0 127 H540 V151 H0 Z" fill="#382d2a" />
      <path d="M0 10 Q60 25 107 0 M540 10 Q480 25 433 0 M0 131 H540" stroke="#b88962" fill="none" />
      <rect x="135" y="9" width="270" height="4" rx="2" fill={faces.length ? '#ffe9b6' : '#504636'} />
      {curtain ? witnesses.map((person, i) => {
        const revealed = faces.includes(person)
        return (
          <g key={person} transform={'translate(' + (110+i*106) + ' 0)'}>
            {revealed && <path fill="url(#stageFlash)" d="M-12 10 H12 L53 126 H-53 Z" />}
            <path d="M-34 126 L-30 83 Q-27 71 -6 69 H8 Q28 71 30 85 L34 126 Z" fill="#091416" />
            {revealed && <>
              <ellipse cy="52" rx="15" ry="20" fill="#e8bc8b" />
              <path fill="#2c2320" d={i % 2 === 0 ?
                'M-15 66 Q-25 33 -4 30 Q22 26 17 69 L11 60 L9 44 L-9 49 L-13 63 Z' :
                'M-15 56 L-18 39 L-14 30 L-9 33 Q10 22 17 40 L15 55 L10 42 Q3 48 -11 45 Z'} />
              <path d="M-9 52 h5 M4 52 h5 M-4 62 h8" stroke="#372f2b" strokeWidth="1.6" />
              {i >= 2 && <path d="M-13 48 h11 v8 h-11 Z M2 48 h11 v8 h-11 Z M-2 51 H2" stroke="#4d3d31" strokeWidth="1.5" fill="none" />}
              <rect x="-30" y="81" width="60" height="24" fill="#efcf9e" />
              <text y="98" fill="#1a2825" fontSize="15" textAnchor="middle">{person}</text>
            </>}
            <path d="M0 125 V110" stroke="#b59574" strokeWidth="6" />
            <path d="M-20 113 L-7 109 Q1 105 12 109 Q18 109 19 113 L18 118 H-13 Z" fill="#fff2cc" />
          </g>
        )
      }) : <g>
        <rect x="203" y="19" width="134" height="107" stroke="#b8dbd3" fill="#4f9997" fillOpacity=".15" />
        <circle cx="263" cy="75" r="15" fill="#172423" />
        <rect x="233" y="87" width="60" height="39" rx="9" fill="#172423" />
        <path d="M203 76 Q257 86 337 68 V126 H203 Z" fill="#b62c2b" opacity=".8" />
        <rect x="278" y="49" width="47" height="28" fill="#f4ecdb" />
        <text x="301" y="69" fontSize="17" textAnchor="middle">{second >= 5 ? 271 : 317}</text>
      </g>}
      <path d="M0 147 H540" stroke="#b88962" strokeWidth="2" />
    </svg>
  )
}

function LowerImage({ second }: StillProps) {
  const lit = lowerFlashes.some(time => time === second)
  const contact = second === strikeFrame
  return (
    <svg viewBox="0 0 540 151" aria-hidden="true" className="w-full">
      <rect width="540" height="151" fill={lit ? '#647f76' : '#263e3d'} />
      {[0,86,172,258,344,430,516].map(x => <path key={x} d={'M' + x + ' 0v146l86 -146'} stroke="#172c2c" fill="none" strokeWidth="6" />)}
      <path d="M0 131 H540 V151 H0 Z M120 0 V140 H135 V0 Z M337 0 V140 H352 V0 Z" fill="#10201f" />
      <path d="M139 130 H331 V143 H139 Z" fill="#9aaba1" />
      <path d="M140 135 H331" stroke="#394d4a" strokeWidth="3" strokeDasharray="11 5" />
      <rect x="154" y="10" width="137" height="6" fill={lit ? '#c1ffe9' : '#3e5650'} />
      <g transform={second > strikeFrame ? 'translate(219 109) rotate(-86)' : 'translate(224 85)'}>
        <path d="M-23 44 L-18 -6 Q-15 -24 9 -16 L22 4 L16 44 Z" fill="#273432" stroke="#b0d1c1" />
        <circle cy="-32" r="16" fill="#d0dbbc" /><path d="M-17 -31 Q-19 -54 6 -48 L17 -39 L-6 -35 L-9 -25 Z" fill="#182823" />
        <path d="M-14 -3 L-39 19 H-62" stroke="#152825" strokeWidth="11" fill="none" />
      </g>
      <g transform={'translate(' + (305 + Math.max(0,4-second)*28) + ' 0)'}>
        <path d="M-27 131 L-23 63 Q-14 48 12 55 L22 73 L28 131 Z" fill="#081716" />
        <circle cy="42" r="17" fill="#081716" />
        <path d="M-10 65 L-33 51" fill="none" stroke="#081716" strokeWidth="11" />
        <path d={contact ? 'M-31 51 L-69 56' : second < 4 ? 'M-31 51 L-49 7' : 'M-31 51 L-44 90'} stroke="#d7e6da" strokeWidth="5" />
      </g>
      <rect x="258" y="21" width="282" height="28" fill="#111e20" />
      <path d="M258 24 H540 M258 45 H540" stroke="#52665f" strokeWidth="2" />
      <path d="M405 131 L540 55" stroke="#172623" strokeWidth="12" />
    </svg>
  )
}

export function FilmStills({ time, origin }: Readonly<{ time: number; origin: number }>) {
  const local = time - origin
  const inRange = local >= 0 && local <= lowerLength
  const faces = facesAt(time)
  const upperNote = time < 8 ? (time >= 5 ? '沈砚改写白板上的号码' : '红潮漫过正面玻璃') :
    faces.length ? '同帧辨认到 ' + faces.join('、') : '四只白手套，面孔不可辨'
  const lowerNote = !inRange ? '将播放头移入下层胶片' :
    local < strikeFrame ? '沈砚起身，另一人靠近' :
    local === strikeFrame ? '灯亮，另一人击中沈砚，横梁挡脸' : '沈砚倒回底板'
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <figure className="overflow-hidden rounded border border-white/15 bg-[#091a1a]">
        <figcaption className="flex justify-between px-3 py-2 text-sm text-[#efbf7b]">
          <span>U　台上 · 校报机位</span><span className="mono">零点 +{time} s</span>
        </figcaption>
        <StageImage second={time} />
        <p className="px-3 py-2 text-sm">{upperNote}</p>
      </figure>
      <figure className="overflow-hidden rounded border border-white/15 bg-[#091a1a]">
        <figcaption className="flex justify-between px-3 py-2 text-sm text-[#8ad5bc]">
          <span>L　台下 · 检修机位</span><span className="mono">{inRange ? '本机 ' + local + ' s' : '片段外'}</span>
        </figcaption>
        {inRange ? <LowerImage second={local} /> : <div className="grid aspect-[540/151] place-items-center bg-black/20 text-[#a8beb6]">无记录</div>}
        <p className="px-3 py-2 text-sm">{lowerNote}</p>
      </figure>
    </div>
  )
}
