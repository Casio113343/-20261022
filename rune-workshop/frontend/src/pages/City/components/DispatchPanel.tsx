import { budget, districts, normalizePlan, reportLabel } from "../functions/dispatch";
import type { Advice, ConverterMode, Day, Plan, TurnRecord } from "../objects/City";

type Props = Readonly<{
  day: Day; plan: Plan; preview?: TurnRecord; advice: readonly Advice[];
  busy: boolean; onPlan: (plan: Plan) => void; onPreview: () => void; onDeploy: () => void; onAdvice: () => void;
}>;

export function DispatchPanel({ day, plan, preview, advice, busy, onPlan, onPreview, onDeploy, onAdvice }: Props) {
  const totals = budget(day, plan);
  const patch = (update: Partial<Plan>) => onPlan(normalizePlan(day, { ...plan, ...update }));
  return (
    <section className="rounded-2xl border border-[#324551] bg-[#15212b] p-4 sm:p-5" aria-label="符文调度">
      <header className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold text-[#f1f6fb]">符文调度</h2>
        <button type="button" disabled={busy} onClick={onAdvice} className="rounded-md border border-[#4a677a] px-3 py-1.5 text-sm text-cyan-100 hover:bg-white/10">求解建议</button>
      </header>
      <div className="mb-4 flex items-center gap-2 rounded-lg border border-[#3b4d57] bg-[#101a23] px-2 py-2 text-sm">
        <img src="/art/source.jpg" alt="" className="size-10 rounded object-contain" />
        <span className="flex-1 text-[#f3bb80]">炉芯 {totals.fire} 火</span>
        <span className="text-[#93acbf]" aria-hidden="true">→</span>
        <img src="/art/convert.jpg" alt="" className="size-10 rounded object-contain" />
        <span className="flex-1 text-[#83ddea]">转化 {totals.converted} 寒{totals.loss > 0 && <span className="block text-xs text-[#a9bfd2]">损耗 {totals.loss}</span>}</span>
      </div>
      <fieldset disabled={busy} className="space-y-3">
        <label className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-sm text-[#dfeaf1]">
          <input type="checkbox" checked={plan.useFuel} disabled={day.spec.fuel === 0 || (plan.converter === "service" && day.spec.fuel === 1)} onChange={(event) => patch({ useFuel: event.target.checked })} className="size-4 accent-[#ecc189]" />
          投入 1 煤晶，炉芯 +2 火能
        </label>
        {day.spec.wear != null && <label className="grid gap-1 text-sm text-[#bfd1df]">
          转化器操作
          <select value={plan.converter ?? ""} onChange={(event) => patch({ converter: event.target.value ? event.target.value as ConverterMode : null })}
            className="rounded-md border border-[#4a677a] bg-[#101a23] px-2 py-2 text-[#e8f4fc]">
            <option value="">常规转化</option>
            <option value="overdrive" disabled={day.spec.wear > 2}>增压：+2 寒能，+2 磨损</option>
            <option value="service" disabled={day.spec.wear === 0 || day.spec.fuel <= Number(plan.useFuel)}>检修：−1 煤晶，−2 磨损</option>
          </select>
          <span className="text-xs leading-relaxed text-[#a9bfd2]">增压需至少 2 点火能。磨损满 4 时额外损耗 1 点，且无法增压。检修即时生效。</span>
        </label>}
        <label className="block text-sm text-[#bfd1df]">
          <span className="flex justify-between"><span>医院 · 火能</span><strong className="text-[#f3bb80]">{plan.hospitalFire} / {day.spec.hospital}</strong></span>
          <input aria-label="分配给医院的火能" type="range" min="0" max={totals.fire - (plan.converter === "overdrive" ? 2 : 0)} value={plan.hospitalFire}
            onChange={(event) => patch({ hospitalFire: Number(event.target.value) })} className="mt-1.5 w-full accent-[#f3bb80]" />
        </label>
        <label className="flex items-center justify-between gap-2 text-sm text-[#bfd1df]">
          蓄能符文
          <select aria-label="蓄能符文" value={plan.batteryChange} onChange={(event) => patch({ batteryChange: Number(event.target.value) })}
            className="rounded-md border border-[#4a677a] bg-[#101a23] px-2 py-1.5 text-[#e8f4fc]">
            {[-2, -1, 0, 1, 2].filter((delta) => delta >= -day.spec.battery && delta <= Math.min(2 - day.spec.battery, totals.converted))
              .map((delta) => <option key={delta} value={delta}>{delta === 0 ? "保留库存" : delta > 0 ? `存入 ${delta} 点寒能` : `释放 ${-delta} 点寒能`}</option>)}
          </select>
        </label>
        <label className="block text-sm text-[#bfd1df]">
          <span className="flex justify-between"><span>冷却站 · 寒能</span><strong className="text-[#83ddea]">{plan.pumpCold} / {day.spec.pump}</strong></span>
          <input aria-label="分配给冷却站的寒能" type="range" min="0" max={totals.available} value={plan.pumpCold}
            onChange={(event) => patch({ pumpCold: Number(event.target.value) })} className="mt-1.5 w-full accent-[#83ddea]" />
        </label>
        <p className="flex justify-between text-sm text-[#bfd1df]"><span>货运桥 · 剩余寒能</span><strong className="text-[#83ddea]">{totals.bridge} / {day.spec.bridge}</strong></p>
      </fieldset>
      {advice.length > 0 && <ul className="mt-4 grid gap-2 border-t border-[#324551] pt-3" aria-label="调度备选方案">
        {day.spec.wear != null && <li className="text-xs text-[#a9bfd2]">建议只比较今天的供能与库存。保留煤晶和检修时机由你决定。</li>}
        {advice.map((option) => <li key={option.label}>
          <button type="button" disabled={busy} onClick={() => onPlan(option.plan)} className="flex w-full justify-between gap-2 rounded-md border border-[#3b4d57] px-2 py-2 text-left text-sm hover:bg-white/10">
            <span className="text-cyan-100">{option.label}</span><span className="text-[#a9bfd2]">{reportLabel(option.reading, day)}</span>
          </button>
        </li>)}
      </ul>}
      {preview && <div className="mt-4 rounded-lg border border-cyan-300/35 bg-cyan-300/5 p-3" role="status">
        <p className="mb-1 text-sm font-semibold text-cyan-100">试运行 · {reportLabel(preview.reading, day)}</p>
        <ul className="space-y-1 text-sm text-[#bdd3e5]">
          {districts.map((district) => <li key={district.id}>{district.name} {preview.reading[district.id]} / {day.spec[district.id]}</li>)}
          {preview.effects.map((effect) => <li key={effect}>{effect}</li>)}
        </ul>
      </div>}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" disabled={busy} onClick={onPreview} className="rounded-lg border border-[#5c7d93] px-2 py-2.5 text-sm font-medium text-cyan-100 hover:bg-white/10">试运行</button>
        <button type="button" disabled={busy || !preview} onClick={onDeploy} className="rounded-lg bg-[#efc38c] px-2 py-2.5 text-sm font-bold text-[#251a12] hover:bg-[#ffdbab]">部署并推进</button>
      </div>
    </section>
  );
}
