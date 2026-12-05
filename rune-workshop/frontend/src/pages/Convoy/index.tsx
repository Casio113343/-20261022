import { useState } from "react";
import { DeparturePicker, useDeparture } from "../../features/career/components/DeparturePicker";
import { RegisterVictory } from "../../features/career/components/RegisterVictory";
import { FieldControls } from "./components/FieldControls";
import { RouteMap } from "./components/RouteMap";
import { samePosition } from "./functions/map";
import { useConvoy } from "./hooks/useConvoy";
import type { Action, Convoy, Position } from "./objects/Convoy";

function Field({ convoy, busy, onAction }: Readonly<{ convoy: Convoy; busy: boolean; onAction: (action: Action) => void }>) {
  const [coordinate, setCoordinate] = useState<Position>(convoy.position);
  const selected = convoy.tiles.find((tile) => samePosition(tile.position, coordinate));
  if (!selected) return null;
  const finished = convoy.stage !== "travel";
  return <>
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="mb-1 text-sm tracking-wide text-[#a9c9dd]">{finished ? "护送结算" : `第 ${convoy.version + 1} / ${convoy.deadline} 回合 · ${convoy.weather}`}</p>
        <h2 className="font-display text-3xl font-bold sm:text-4xl">{convoy.stage === "delivered" ? "药品送达" : convoy.stage === "lost" ? "护送失败" : "前往曙灯医院"}</h2>
      </div>
      <p className="text-sm text-[#bdcddd]">在 12 回合内交付至少 2 箱完好药品</p>
    </div>
    <dl className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="车队资源">
      {[
        ["燃料", convoy.fuel], ["保温", `${convoy.heat} / 6`], ["车体", `${convoy.hull} / 3`], ["完好药品", `${convoy.cargo} / 3`],
      ].map(([label, value]) => <div key={label} className="flex items-center justify-between rounded-lg border border-[#536172] bg-[#18222f] px-3 py-2">
        <dt className="text-sm text-[#bccfe0]">{label}</dt><dd className="font-bold tabular-nums text-[#f1cc99]">{value}</dd>
      </div>)}
    </dl>
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.8fr)_minmax(280px,1fr)]">
      <RouteMap convoy={convoy} selected={selected} onSelect={(tile) => setCoordinate(tile.position)} />
      <div className="space-y-3">
        {!finished && <FieldControls convoy={convoy} selected={selected} busy={busy} onAction={onAction} />}
        <section className="rounded-2xl border border-[#536172] bg-[#18222f] p-4" aria-label="车队记录">
          <h3 className="font-display text-xl font-bold">车队记录</h3>
          <p role="status" className="my-2 text-sm text-[#f1cc99]">{convoy.log.at(-1)}</p>
          {convoy.log.length > 1 && <details className="text-sm text-[#bccfe0]">
            <summary className="cursor-pointer">查看行动记录</summary>
            <ol className="mt-2 list-decimal space-y-1 pl-5">{convoy.log.slice(0, -1).map((entry, index) => <li key={index}>{entry}</li>)}</ol>
          </details>}
          {convoy.stage === "delivered" && <RegisterVictory mode="convoy" id={convoy.id} />}
        </section>
      </div>
    </div>
  </>;
}

export function ConvoyGame() {
  const game = useConvoy();
  const [restart, setRestart] = useState(false);
  const departure = useDeparture("convoy");
  const { view, busy } = game;
  return <main className="min-h-screen bg-[#101922] text-[#eff5fc]">
    <div className="mx-auto max-w-[1360px] px-4 pb-10 sm:px-7">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#536172] py-4">
        <h1 className="font-display text-xl font-bold tracking-wide text-[#f1cc99] sm:text-2xl">霜河护送</h1>
        <div className="flex flex-wrap gap-2">
          {view.kind === "ready" && <button type="button" disabled={busy} onClick={() => setRestart((value) => !value)}
            className="rounded-md border border-[#536172] px-3 py-1.5 text-sm hover:bg-white/10">新护送</button>}
          <a href="#" className="rounded-md border border-[#536172] px-3 py-1.5 text-sm hover:bg-white/10">返回寒潮战役</a>
          <a href="#career" className="rounded-md border border-[#536172] px-3 py-1.5 text-sm hover:bg-white/10">成长档案</a>
        </div>
      </header>
      {game.error && <p role="alert" className="mb-3 rounded-lg border border-orange-300/40 bg-orange-300/10 p-3 text-sm text-orange-100">{game.error}</p>}
      {restart && view.kind === "ready" && <div className="mb-3 flex flex-wrap items-center gap-3 rounded-lg border border-[#536172] bg-[#18222f] p-3 text-sm">
        <span>开始新护送会生成新的路况、暴雪时机和初始物资。</span>
        <DeparturePicker departure={departure} disabled={busy} />
        <button type="button" disabled={busy} onClick={() => { setRestart(false); void game.start(departure.selection); }}
          className="rounded bg-[#e9c28c] px-3 py-1 text-[#2b2015]">开始新护送</button>
        <button type="button" onClick={() => setRestart(false)} className="rounded border border-[#536172] px-3 py-1">取消</button>
      </div>}
      {view.kind === "ready" ? <Field key={view.convoy.id} convoy={view.convoy} busy={busy} onAction={(action) => void game.act(view.convoy, action)} />
        : <section className="relative isolate grid min-h-[420px] items-end overflow-hidden rounded-2xl border border-[#536172]">
          <img src="/art/convoy-pass.jpg" alt="" className="absolute inset-0 -z-20 size-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#101922] via-[#101922]/40 to-transparent" />
          <div className="space-y-3 p-6 sm:p-9">
            <h2 className="font-display text-3xl font-bold sm:text-5xl">把药品送过霜河</h2>
            <p className="max-w-lg text-[#dfebf4]">带着三箱药品出发。绕远会耗燃料，抄近路可能压裂冰面。留意暴雪，至少把两箱完好药品送到医院。</p>
            {view.kind === "landing" && <DeparturePicker departure={departure} disabled={busy} />}
            {view.kind === "loading" ? <p role="status">正在读取护送存档…</p> :
              <button type="button" disabled={busy} onClick={() => view.kind === "unavailable" ? game.retry() : void game.start(departure.selection)}
                className="rounded-lg bg-[#e9c28c] px-5 py-2.5 font-bold text-[#2b2015] hover:bg-[#fbdbaa]">
                {view.kind === "unavailable" ? "重新连接护送服务" : busy ? "正在出发…" : "开始护送"}
              </button>}
          </div>
        </section>}
    </div>
  </main>;
}
