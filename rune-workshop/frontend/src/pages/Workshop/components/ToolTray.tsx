import type { Device } from "../objects/Workshop";

type Props = Readonly<{
  nodes: readonly Device[];
  placed: readonly string[];
  splits: Readonly<Record<string, number>>;
  busy: boolean;
  onToggle: (id: string) => void;
  onAdjust: (id: string, value: number) => void;
}>;

export function ToolTray({ nodes, placed, splits, busy, onToggle, onAdjust }: Props) {
  const tools = nodes.filter((node) => !node.fixed);
  return (
    <section aria-label="符文工具箱" className="min-w-0 rounded-xl border border-line bg-panel p-4">
      <h2 className="mb-3 font-semibold text-brass">符文工具箱</h2>
      {!tools.length && <p className="text-sm text-muted">本关可以直接连接炉芯和机关。</p>}
      <div className="flex flex-wrap items-start gap-2">
        {tools.map((tool) => {
          const onBoard = placed.includes(tool.id);
          return (
            <div key={tool.id} className={`min-w-40 rounded-lg border ${onBoard ? "border-brass/50" : "border-line"} bg-ink/60`}>
              <button type="button" disabled={busy} onClick={() => onToggle(tool.id)} aria-pressed={onBoard} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-white/5">
                <img src={`/art/${tool.art}.jpg`} alt="" className="size-10 rounded object-contain" />
                <span className="text-sm">{tool.name}<span className="block text-xs text-muted">{onBoard ? "已安装 · 点击收回" : "点击安装"}</span></span>
              </button>
              {onBoard && tool.art === "split" && <label className="flex items-center justify-between gap-3 border-t border-line px-2 py-2 text-sm text-muted">
                输出 1 点数
                <select value={splits[tool.id] ?? 3} aria-label="分流输出 1 点数" disabled={busy}
                  onChange={(event) => onAdjust(tool.id, Number(event.target.value))} className="rounded border border-line bg-ink px-2 py-1 text-fire">
                  {Array.from({ length: 6 }, (_, index) => index + 1).map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </label>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
