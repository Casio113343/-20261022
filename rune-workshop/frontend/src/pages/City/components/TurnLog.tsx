import { useState } from "react";
import { districts } from "../functions/dispatch";
import type { TurnRecord } from "../objects/City";

export function TurnLog({ history }: Readonly<{ history: readonly TurnRecord[] }>) {
  const [pick, setPick] = useState<number>();
  const selected = history.find((record) => record.day.number === pick) ?? history.at(-1);
  return <section className="rounded-2xl border border-[#324551] bg-[#14202a] p-4" aria-label="战役日志">
    <h2 className="font-display text-xl font-bold text-[#f1f6fb]">战役日志</h2>
    {!selected ? <p className="mt-2 text-sm text-[#a9bfd2]">部署首个方案后，这里会记录每座设施的结果。</p> : <>
      <div className="my-3 flex flex-wrap gap-2" aria-label="回合回放">
        {history.map((record) => <button type="button" key={record.day.number} aria-pressed={record.day.number === selected.day.number}
          className={`rounded border border-[#435b6c] px-3 py-1.5 text-sm ${record.day.number === selected.day.number ? "bg-[#2b4859] text-cyan-100" : "text-[#b0c8d9] hover:bg-white/10"}`}
          onClick={() => setPick(record.day.number)}>第 {record.day.number} 天</button>)}
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        {districts.map((zone) => <p key={zone.id} className="rounded-lg bg-[#1d2d3a] p-2.5 text-sm text-[#d1e3ee]">
          {zone.name} <span className={selected.reading[zone.id] >= selected.day.spec[zone.id] ? "text-emerald-300" : "text-orange-300"}>{selected.reading[zone.id]} / {selected.day.spec[zone.id]}</span>
        </p>)}
      </div>
      <ul className="mt-3 space-y-1 text-sm text-[#b0c8d9]">{selected.effects.map((effect) => <li key={effect}>{effect}</li>)}</ul>
    </>}
  </section>;
}
