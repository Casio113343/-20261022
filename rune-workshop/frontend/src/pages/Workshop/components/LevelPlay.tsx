import { portName, wireKey } from "../functions/circuit";
import { useCircuit } from "../hooks/useCircuit";
import type { Level } from "../objects/Workshop";
import { Board } from "./Board";
import { ToolTray } from "./ToolTray";

type Props = Readonly<{ level: Level; onClear: () => void; next?: () => void; onBusy: (busy: boolean) => void }>;

export function LevelPlay({ level, onClear, next, onBusy }: Props) {
  const game = useCircuit(level, onClear);
  const { work, busy, result, playbackDone, selected } = game;
  const cleared = playbackDone && result?.status === "cleared";
  const failed = work.kind === "error" || (playbackDone && result?.status !== "cleared");
  const hint = work.kind === "hint" ? work.hint : undefined;
  const message = work.kind === "running" ? "正在验证并运行线路…"
    : work.kind === "hinting" ? "正在寻找提示…"
    : work.kind === "hint" ? work.hint.message
    : work.kind === "result" ? playbackDone ? work.result.message : "能量正在沿线路流动…"
    : work.message ?? (selected ? `已选择 ${portName(level.nodes, selected, "outputs")}，请点击目标输入。` : "先点击输出端口，再点击目标输入端口。");

  async function perform(action: () => Promise<void>) {
    onBusy(true);
    try { await action(); } finally { onBusy(false); }
  }

  return (
    <div className="min-w-0 space-y-3">
      <header className="flex flex-wrap items-end justify-between gap-3 px-1 pb-2">
        <div>
          <p className="mb-1 text-xs text-brass">第 {level.id} 关</p>
          <h2 className="font-display text-3xl font-bold tracking-wide sm:text-4xl">{level.name}</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">{level.description}</p>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted" aria-label="端口颜色图例">
          <span><span className="mr-1.5 text-fire">●</span>火能</span>
          <span><span className="mr-1.5 text-cold">●</span>寒能</span>
        </div>
      </header>
      <Board nodes={level.nodes} placed={game.placed} wires={game.circuit.wires} flows={game.flows} goals={playbackDone ? result?.goals ?? [] : []}
        selected={selected} busy={busy} issue={result?.node} onInput={game.connect}
        onOutput={(port) => game.setSelected(port)} onPlace={game.toggle} />
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-panel px-4 py-3" aria-label="运行控制">
        <p role="status" className={`min-w-0 flex-1 text-sm sm:text-base ${cleared ? "text-emerald-300" : failed ? "text-red-300" : "text-stone-200"}`}>
          {cleared && <span aria-hidden="true">✓ </span>}{message}
        </p>
        <div className="flex flex-wrap gap-2">
          {hint?.solution && <button type="button" onClick={() => hint.solution && game.apply(hint.solution)} className="rounded-lg border border-brass/50 px-3 py-2 text-sm text-brass hover:bg-brass/10">载入方案</button>}
          <button type="button" disabled={busy} onClick={() => void perform(() => game.hint(work.kind === "hint"))} className="rounded-lg border border-line px-3 py-2 text-sm hover:border-brass">
            {work.kind === "hint" && !work.detailed ? "求解方案" : "提示"}
          </button>
          <button type="button" disabled={busy} onClick={game.reset} className="rounded-lg border border-line px-3 py-2 text-sm hover:border-brass">重置</button>
          <button type="button" disabled={busy} onClick={cleared && next ? next : () => void perform(game.run)}
            className="rounded-lg bg-brass px-5 py-2 text-sm font-bold text-[#21160d] transition hover:bg-[#ffd49f]">
            {cleared && next ? "进入下一关" : "运行线路"}
          </button>
        </div>
      </section>
      <div className="grid gap-3 lg:grid-cols-[1.1fr_1fr]">
        <ToolTray nodes={level.nodes} placed={game.placed} splits={game.circuit.splits} busy={busy} onToggle={game.toggle} onAdjust={game.adjust} />
        <section className="min-w-0 rounded-xl border border-line bg-panel p-4" aria-label="连线列表">
          <h2 className="mb-2 font-semibold text-brass">当前连线 <span className="text-sm font-normal text-muted">· {game.circuit.wires.length}</span></h2>
          {!game.circuit.wires.length && <p className="text-sm text-muted">接好的线路会显示在这里。</p>}
          <ul className="space-y-1">
            {game.circuit.wires.map((wire) => (
              <li key={wireKey(wire)} className="flex items-center justify-between gap-2 rounded bg-ink/45 px-2 py-1 text-sm">
                <span>{portName(level.nodes, wire.from, "outputs")} → {portName(level.nodes, wire.to, "inputs")}</span>
                <button type="button" disabled={busy} onClick={() => game.remove(wire)} aria-label={`拆除 ${portName(level.nodes, wire.from, "outputs")} 至 ${portName(level.nodes, wire.to, "inputs")}`}
                  className="shrink-0 rounded px-2 py-1 text-muted hover:bg-white/5 hover:text-brass">拆除</button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
