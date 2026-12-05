import { useState } from "react";
import { DeparturePicker, useDeparture } from "../../features/career/components/DeparturePicker";
import { RegisterVictory } from "../../features/career/components/RegisterVictory";
import { Workshop } from "../Workshop";
import { DispatchPanel } from "./components/DispatchPanel";
import { DistrictMap } from "./components/DistrictMap";
import { TurnLog } from "./components/TurnLog";
import { initialPlan } from "./functions/dispatch";
import { useCampaign } from "./hooks/useCampaign";
import type { City, Day, Plan, Zone } from "./objects/City";

type Game = ReturnType<typeof useCampaign>;

function TurnControls({ city, day, game }: Readonly<{ city: City; day: Day; game: Game }>) {
  const [plan, setPlan] = useState(initialPlan);
  return <DispatchPanel day={day} plan={plan} preview={game.preview?.day.number === day.number ? game.preview : undefined}
    assessment={game.assessment} busy={game.busy !== null}
    onPlan={(next: Plan) => { setPlan(next); game.clearPreview(); }}
    onPreview={() => void game.turn(city, plan, false)}
    onDeploy={() => void game.turn(city, plan, true)}
    onAdvice={() => void game.suggest(city)} />;
}

function CampaignBoard({ city, game }: Readonly<{ city: City; game: Game }>) {
  const [zone, setZone] = useState<Zone>("hospital");
  const [showRestart, setShowRestart] = useState(false);
  const departure = useDeparture("city");
  const last = city.state.history.at(-1);
  const pressure = city.state.wear != null;
  const title = city.stage === "saved" ? "城市撑过了最后一夜" : city.stage === "lost" ? "寒潮压垮了城市" : "部分城区被迫撤离";
  return <>
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="mb-1 text-sm tracking-widest text-[#8fbed4]">{pressure ? "高压战役 · " : ""}{city.day ? `寒潮第 ${city.day.number} / ${city.maximumDay} 天` : "战役结局"}</p>
        <h2 className="font-display text-3xl font-bold text-[#f2f6fa] sm:text-4xl">{city.day?.name ?? title}</h2>
        <p className="mt-2 text-sm text-[#adc3d5]">{city.day?.event ?? `共部署 ${city.state.version} 次，剩余 ${city.state.integrity} 点城市韧性。`}</p>
      </div>
      <button type="button" disabled={game.busy !== null} onClick={() => setShowRestart((show) => !show)}
        className="rounded-md border border-[#4a677a] px-3 py-1.5 text-sm text-[#c2d6e6] hover:bg-white/10">{pressure ? "新战役" : "新战役 / 高压挑战"}</button>
    </div>
    {showRestart && <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-[#4a677a] p-3 text-sm text-[#d6e7f0]">
      <p>新战役会生成新的天气和供能需求。</p>
      <DeparturePicker departure={departure} disabled={game.busy !== null} />
      <button type="button" disabled={game.busy !== null} onClick={() => { setShowRestart(false); void game.start(false, departure.selection); }} className="rounded border border-[#4a677a] px-3 py-1">普通战役</button>
      <button type="button" disabled={game.busy !== null} onClick={() => { setShowRestart(false); void game.start(true, departure.selection); }} className="rounded bg-[#efc38c] px-3 py-1 text-[#251a12]">高压挑战</button>
      <button type="button" onClick={() => setShowRestart(false)} className="rounded border border-[#4a677a] px-3 py-1">取消</button>
    </div>}
    <dl className={`mb-4 grid grid-cols-2 gap-2 ${pressure ? "sm:grid-cols-5" : "sm:grid-cols-4"}`} aria-label="战役库存">
      {[
        ["城市韧性", `${city.state.integrity} / 3`],
        ["医院应急储备", city.state.wardReserve],
        ["蓄能符文", `${city.state.battery} / 2`],
        ["煤晶库存", city.state.fuel],
        ...(pressure ? [["转化器磨损", `${city.state.wear} / 4`]] : []),
      ].map(([label, value]) => <div key={label} className="flex items-center justify-between gap-2 rounded-lg border border-[#324551] bg-[#14202a] px-3 py-2">
        <dt className="text-sm text-[#b2c9da]">{label}</dt><dd className="font-semibold text-[#f3c790]">{value}</dd>
      </div>)}
    </dl>
    {pressure && city.day && <p className="mb-4 rounded-lg border border-[#795738] bg-[#2a241f] px-3 py-2 text-sm text-[#f3c790]">
      胜利条件：第 7、8 天连续三座设施达标。货运补给窗口：第 2、4、6 天。
    </p>}
    {game.error && <p role="alert" className="mb-3 rounded-lg border border-orange-300/40 bg-orange-300/10 p-3 text-sm text-orange-100">{game.error}</p>}
    {game.busy && <p role="status" className="mb-2 text-sm text-cyan-100">正在{({ start: "开启战役", preview: "试运行", deploy: "结算回合", advice: "分析供能" })[game.busy]}…</p>}
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.75fr)_minmax(320px,1fr)]">
      <div className="min-w-0 space-y-4">
        <DistrictMap city={city} zone={zone} onZone={setZone} />
        {last && city.day && <p className="rounded-lg border border-[#324551] bg-[#172633] p-3 text-sm leading-relaxed text-[#c7dce8]">上次部署 · {last.effects.join(" ")}</p>}
        <TurnLog key={city.id} history={city.state.history} />
      </div>
      {city.day ? <TurnControls key={`${city.id}:${city.state.version}`} city={city} day={city.day} game={game} />
        : <section className="rounded-2xl border border-[#324551] bg-[#14202a] p-5">
          <h3 className="mb-2 font-display text-xl font-bold">{title}</h3>
          <p className="text-sm text-[#b2c9da]">从战役日志查看每一天的部署与后果。</p>
          {city.stage === "saved" && <RegisterVictory mode="city" id={city.id} />}
        </section>}
    </div>
  </>;
}

export function CityGame() {
  const game = useCampaign();
  const [training, setTraining] = useState(false);
  const departure = useDeparture("city");
  if (training) return <><div className="mx-auto max-w-[1540px] px-4 pt-4 sm:px-7">
    <button className="rounded-lg border border-[#4a677a] px-3 py-1.5 text-sm text-cyan-100" onClick={() => setTraining(false)}>返回寒潮战役</button>
  </div><Workshop /></>;
  const { screen, busy, error } = game;
  return <main className="min-h-screen bg-[#101921] text-[#e9f3f8]">
    <div className="mx-auto max-w-[1460px] px-4 pb-10 sm:px-7">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#324551] py-4">
        <h1 className="font-display text-xl font-bold tracking-wide text-[#f3c790] sm:text-2xl">符文工坊 · 寒潮之城</h1>
        <div className="flex flex-wrap gap-2">
        <a href="#convoy" className="rounded-md border border-[#a4865c] px-3 py-1.5 text-sm text-[#f3c790] hover:bg-white/10">霜河护送</a>
        <a href="#career" className="rounded-md border border-[#435b6c] px-3 py-1.5 text-sm text-[#d3e3ee] hover:bg-white/10">成长档案</a>
        <button type="button" disabled={busy !== null} onClick={() => setTraining(true)} className="shrink-0 rounded-md border border-[#435b6c] px-3 py-1.5 text-sm text-[#d3e3ee] hover:bg-white/10">符文训练</button>
        </div>
      </header>
      {screen.kind === "ready" ? <CampaignBoard key={screen.city.id} city={screen.city} game={game} />
        : <section className="relative isolate grid min-h-[490px] items-end overflow-hidden rounded-2xl border border-[#324551] sm:min-h-[560px]">
          <img src="/art/cold-city.jpg" alt="" className="absolute inset-0 -z-20 size-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#0c151c] via-[#0c151c]/45 to-transparent" />
          <div className="max-w-2xl space-y-4 p-5 sm:p-8">
            <p className="text-sm tracking-widest text-[#f3c790]">城市救援战役</p>
            <h2 className="font-display text-4xl font-bold tracking-wide text-white sm:text-6xl">寒潮之城</h2>
            <p className="max-w-md leading-relaxed text-[#e0edf5]">一场寒潮逼近霜河。决定三座设施的能源流向，并为明天保留煤晶和寒能。</p>
            {error && <p role="alert" className="text-sm text-orange-200">{error}</p>}
            {screen.kind === "opening" ? <p role="status">正在读取战役存档…</p>
              : screen.kind === "unavailable" ? <button type="button" onClick={game.retry} className="rounded-lg bg-[#efc38c] px-5 py-2.5 font-bold text-[#251a12]">重新连接</button>
              : <div className="flex flex-wrap items-center gap-3">
                <DeparturePicker departure={departure} disabled={busy !== null} />
                <button type="button" disabled={busy !== null} onClick={() => void game.start(true, departure.selection)}
                  className="rounded-lg bg-[#efc38c] px-5 py-2.5 font-bold text-[#251a12] hover:bg-[#ffdbab]">{busy ? "正在开启…" : "高压挑战 · 8 天"}</button>
                <button type="button" disabled={busy !== null} onClick={() => void game.start(false, departure.selection)}
                  className="rounded-lg border border-[#91a7b5] px-5 py-2.5 font-medium text-[#e9f3f8] hover:bg-white/10">普通战役 · 6 天</button>
              </div>}
          </div>
        </section>}
    </div>
  </main>;
}
