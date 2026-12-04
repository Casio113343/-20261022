import { useEffect, useState } from "react";
import { LevelPlay } from "./components/LevelPlay";
import { useLevels } from "./hooks/useLevels";

const progressKey = "rune-workshop:cleared";

function readProgress(): readonly number[] {
  try {
    const entry: unknown = JSON.parse(window.localStorage.getItem(progressKey) ?? "[]");
    return Array.isArray(entry) ? entry.filter((value): value is number => Number.isInteger(value)) : [];
  } catch { return []; }
}

export function Workshop() {
  const { status, retry } = useLevels();
  const [picked, setPicked] = useState(1);
  const [cleared, setCleared] = useState(readProgress);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    try { window.localStorage.setItem(progressKey, JSON.stringify(cleared)); }
    catch { /* 当前试玩仍可继续。 */ }
  }, [cleared]);

  const levels = status.kind === "ready" ? status.levels : [];
  const level = levels.find((entry) => entry.id === picked) ?? levels[0];
  const next = level ? levels[levels.findIndex((item) => item.id === level.id) + 1] : undefined;
  const done = levels.filter((entry) => cleared.includes(entry.id)).length;

  return (
    <main className="mx-auto max-w-[1540px] px-4 pb-8 sm:px-7">
      <header className="mb-6 flex items-center justify-between gap-4 border-b border-line py-4">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-content-center rounded-lg border border-brass/40 bg-brass/10 text-2xl text-brass" aria-hidden="true">◇</span>
          <div><h1 className="font-display text-2xl font-bold tracking-widest text-brass">符文工坊</h1><p className="mt-0.5 text-xs tracking-[0.22em] text-muted">RUNE WORKSHOP</p></div>
        </div>
        {levels.length > 0 && <p className="rounded-full border border-line px-3 py-1.5 text-sm text-muted">已通关 <strong className="text-brass">{done}</strong> / {levels.length}</p>}
      </header>
      {status.kind === "loading" && <p role="status">正在载入工坊…</p>}
      {status.kind === "error" && <section className="rounded-xl border border-line bg-panel p-5" role="alert">
        <p>{status.message}</p>
        <button type="button" className="mt-4 rounded bg-brass px-4 py-2 text-ink" onClick={retry}>重新连接</button>
      </section>}
      {level && <div className="grid items-start gap-4 xl:grid-cols-[208px_minmax(0,1fr)]">
        <nav aria-label="关卡选择" className="rounded-xl border border-line bg-panel p-3">
          <h2 className="mb-2 px-2 text-sm font-semibold text-muted">工坊关卡</h2>
          <div className="grid grid-cols-2 gap-1 sm:grid-cols-4 xl:grid-cols-1">
            {levels.map((item) => {
              const active = item.id === level.id;
              return <button key={item.id} type="button" onClick={() => setPicked(item.id)} disabled={busy} aria-current={active ? "step" : undefined}
                className={`flex items-center gap-2 rounded-lg border px-2 py-2.5 text-left text-sm ${active ? "border-brass/45 bg-brass/12 text-brass" : "border-transparent text-stone-200 hover:border-line hover:bg-white/5"}`}>
                <span className="grid size-6 place-items-center rounded border border-current/25 text-xs">{String(item.id).padStart(2, "0")}</span>
                <span>{item.name}</span>{cleared.includes(item.id) && <span className="ml-auto text-emerald-300" aria-label="已通关">✓</span>}
              </button>;
            })}
          </div>
        </nav>
        <LevelPlay key={level.id} level={level} onBusy={setBusy}
          onClear={() => setCleared((previous) => previous.includes(level.id) ? previous : [...previous, level.id])}
          next={next ? () => setPicked(next.id) : undefined} />
      </div>}
    </main>
  );
}
