import { districts } from "../functions/dispatch";
import type { City, Zone } from "../objects/City";

type Props = Readonly<{ city: City; zone: Zone; onZone: (zone: Zone) => void }>;

export function DistrictMap({ city, zone, onZone }: Props) {
  const selected = districts.find((district) => district.id === zone) ?? districts[0];
  const online = { hospital: city.state.hospitalOnline, pump: city.state.pumpOnline, bridge: city.state.bridgeOnline };
  return (
    <section className="overflow-hidden rounded-2xl border border-[#324551] bg-[#14202a]" aria-label="城区地图">
      <div className="relative aspect-[1.8] min-h-[200px] overflow-hidden">
        <img src="/art/cold-city.jpg" alt="寒潮覆盖的城市，左侧为曙灯医院，中部为北渠冷却站，右侧为霜河货运桥" className="absolute inset-0 size-full object-cover" />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#101820]/70 via-transparent to-[#101820]/20" />
        {districts.map((district) => (
          <button key={district.id} type="button" aria-pressed={district.id === zone} onClick={() => onZone(district.id)}
            style={{ left: `${district.x}%`, top: `${district.y}%` }}
            className={`absolute -translate-1/2 whitespace-nowrap rounded-md border px-2 py-2 text-[11px] font-bold shadow-md focus-visible:outline-cyan-200 sm:px-3 sm:text-sm
              ${district.id === zone ? "border-cyan-200 bg-[#102634] text-cyan-100 ring-2 ring-cyan-300/45" : "border-[#9fb4bf] bg-[#172430]/95 text-slate-100"}`}>
            <span aria-label={online[district.id] ? "上次供能达标" : "上次供能不足"} className={online[district.id] ? "mr-1.5 text-emerald-300" : "mr-1.5 text-orange-300"}>●</span>
            {district.name}
          </button>
        ))}
      </div>
      <div className="grid gap-3 border-t border-[#324551] px-4 py-3 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="flex items-center gap-3">
          <img src={`/art/${selected.art}.jpg`} alt="" className="size-10 rounded border border-[#324551] object-contain" />
          <div><h3 className="font-semibold text-[#eef5fa]">{selected.name}</h3><p className="text-sm text-[#a8c1d4]">{city.day ? `今日需要 ${city.day.spec[zone]} 点${selected.element}` : "战役已结算"}</p></div>
        </div>
        <p className="text-sm leading-relaxed text-[#bfd1df]">{zone === "bridge" && city.state.wear != null
          ? "第 2、4、6 天需保持桥梁通行，才能接收入库的煤晶。"
          : selected.role}</p>
      </div>
    </section>
  );
}
