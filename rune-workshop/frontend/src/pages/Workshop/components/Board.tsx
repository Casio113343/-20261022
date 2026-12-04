import { elementColor, elementName, samePort, wireKey } from "../functions/circuit";
import type { Device, Element, Flow, Goal, Port, Wire } from "../objects/Workshop";

type Props = Readonly<{
  nodes: readonly Device[];
  placed: readonly string[];
  wires: readonly Wire[];
  flows: readonly Flow[];
  goals: readonly Goal[];
  selected?: Port;
  issue?: string | null;
  busy: boolean;
  onInput: (port: Port) => void;
  onOutput: (port: Port) => void;
  onPlace: (id: string) => void;
}>;

function point(node: Device, index: number, direction: "inputs" | "outputs") {
  return {
    x: node.x * 10 + (direction === "inputs" ? -65 : 65),
    y: node.y * 4.5 + (node[direction].length === 2 ? (index === 0 ? -19 : 19) : 0),
  };
}

function wireShape(from: ReturnType<typeof point>, to: ReturnType<typeof point>): string {
  const distance = Math.max(36, Math.abs(from.x - to.x) * 0.46);
  return `M ${from.x} ${from.y} C ${from.x + distance} ${from.y}, ${to.x - distance} ${to.y}, ${to.x} ${to.y}`;
}

export function Board(props: Props) {
  const { nodes, placed, wires, flows, goals, selected, issue, busy } = props;
  const visible = nodes.filter((node) => node.fixed || placed.includes(node.id));
  const paths = wires.flatMap((wire) => {
    const from = visible.find((node) => node.id === wire.from.node);
    const to = visible.find((node) => node.id === wire.to.node);
    const element = from?.outputs[wire.from.index];
    if (!from || !to || !element) return [];
    const a = point(from, wire.from.index, "outputs");
    const b = point(to, wire.to.index, "inputs");
    return [{ wire, element, a, b, path: wireShape(a, b), flow: flows.find((entry) => wireKey(entry.wire) === wireKey(wire)) }];
  });

  function portButton(node: Device, element: Element, index: number, direction: "inputs" | "outputs") {
    const port = { node: node.id, index };
    const outward = direction === "outputs";
    const side = outward ? "输出" : "输入";
    const isSelected = outward && selected && samePort(selected, port);
    const connected = wires.some((wire) => samePort(outward ? wire.from : wire.to, port));
    const p = point(node, index, direction);
    const label = `${node.name} ${side} ${index + 1} · ${elementName[element]}`;
    return (
      <button
        key={`${node.id}-${direction}-${index}`}
        type="button"
        aria-label={label}
        title={label}
        aria-pressed={outward ? Boolean(isSelected) : undefined}
        disabled={busy}
        onClick={() => outward ? props.onOutput(port) : props.onInput(port)}
        className="absolute z-20 grid size-8 -translate-1/2 place-items-center rounded-full border border-current bg-[#141516] shadow-md transition hover:scale-115"
        style={{ left: `${p.x / 10}%`, top: `${p.y / 4.5}%`, color: elementColor[element], boxShadow: isSelected ? "0 0 0 4px #eab67d55, 0 0 18px currentColor" : undefined }}
      >
        <span className={isSelected || connected ? "size-2.5 rounded-full bg-current" : "size-2.5 rounded-full border border-current"} />
      </button>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[#56402b]" aria-label="可横向滚动的接线棋盘">
      <div className="workbench relative aspect-[20/9] min-w-[760px] isolate">
        <svg className="pointer-events-none absolute inset-0 size-full overflow-visible" viewBox="0 0 1000 450" preserveAspectRatio="none" aria-hidden="true">
          {paths.map(({ wire, element, a, b, path, flow }) => (
            <g key={wireKey(wire)}>
              <path d={path} fill="none" stroke="#090a0b" strokeWidth="7" />
              <path d={path} fill="none" stroke={elementColor[element]} opacity={flow ? 0.75 : 0.46} strokeWidth="3" />
              {flow && <>
                <path className="energized" d={path} fill="none" stroke={elementColor[element]} strokeWidth="4" />
                <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 9} textAnchor="middle" fontSize="18" fontWeight="700" fill={elementColor[element]} stroke="#101213" strokeWidth="5" paintOrder="stroke">
                  {flow.amount}
                </text>
              </>}
            </g>
          ))}
        </svg>
        {nodes.map((node) => {
          const style = { left: `${node.x}%`, top: `${node.y}%` };
          if (!node.fixed && !placed.includes(node.id)) {
            return <button key={node.id} type="button" disabled={busy} onClick={() => props.onPlace(node.id)}
              className="absolute grid h-[25%] w-[13%] -translate-1/2 place-content-center gap-1 rounded-lg border border-dashed border-brass/35 bg-ink/65 p-1 text-center text-sm text-muted hover:border-brass hover:text-brass" style={style}>
              <span aria-hidden="true" className="text-lg text-brass">＋</span>{node.name}
            </button>;
          }
          const goal = goals.find((entry) => entry.node === node.id);
          const active = goal && goal.received >= goal.required;
          const border = issue === node.id ? "border-red-400" : active ? "border-emerald-300 shadow-[0_0_24px_#68dfa240]" : "border-[#856440]";
          return (
            <article key={node.id} className={`absolute z-10 w-[13%] -translate-1/2 overflow-hidden rounded-lg border bg-[#151617] ${border}`} style={style}>
              <img src={`/art/${node.art}.jpg`} alt="" draggable={false} className="mx-auto h-[clamp(46px,6.5vw,92px)] w-full object-contain" />
              <div className="border-t border-line px-1.5 pb-2 pt-1 text-center">
                <h3 className="text-[13px] font-semibold leading-tight text-stone-100 xl:text-sm">{node.name}</h3>
                <p className={`mt-1 text-[11px] leading-tight ${active ? "text-emerald-300" : "text-muted"}`}>
                  {goal ? `${goal.received} / ${goal.required} · ${active ? "已启动" : "不足"}` : node.detail}
                </p>
              </div>
            </article>
          );
        })}
        {visible.flatMap((node) => (["inputs", "outputs"] as const).flatMap((direction) =>
          node[direction].map((element, index) => portButton(node, element, index, direction)),
        ))}
      </div>
    </div>
  );
}
