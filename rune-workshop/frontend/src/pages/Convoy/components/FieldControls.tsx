import { adjacent, samePosition, tileLabel } from "../functions/map";
import type { Action, Convoy, Tile } from "../objects/Convoy";

type Props = Readonly<{ convoy: Convoy; selected: Tile; busy: boolean; onAction: (action: Action) => void }>;
const button = "rounded-lg border border-[#698398] px-3 py-2 text-sm font-medium text-[#e5f4ff] hover:bg-white/10";

export function FieldControls({ convoy, selected, busy, onAction }: Props) {
  const nearby = adjacent(convoy.position, selected.position);
  const here = convoy.tiles.find((tile) => samePosition(tile.position, convoy.position));
  const cost = selected.terrain === "snow" ? 2 : 1;
  const canMove = nearby && selected.terrain !== "blocked" && convoy.fuel >= cost;
  const canScout = nearby && selected.terrain === "ice" && !selected.ice;
  return <section className="rounded-2xl border border-[#536172] bg-[#1a2735] p-4" aria-label="车队行动">
    <h3 className="font-display text-xl font-bold">车队行动</h3>
    <p className="mt-2 text-sm text-[#b8cfdf]">选中 {selected.position.x + 1},{selected.position.y + 1} · {tileLabel(selected)}</p>
    <div className="my-3 flex flex-wrap gap-2">
      <button type="button" disabled={busy || !canMove} onClick={() => onAction({ kind: "move", target: selected.position })}
        className="rounded-lg bg-[#e9c28c] px-3 py-2 text-sm font-bold text-[#2b2015] hover:bg-[#fbdbaa]">前往 · {cost} 燃料</button>
      <button type="button" disabled={busy || !canScout} onClick={() => onAction({ kind: "scout", target: selected.position })} className={button}>勘测冰面</button>
      {here?.terrain === "depot" && <button type="button" disabled={busy || here.used} onClick={() => onAction({ kind: "resupply" })} className={button}>领取 {convoy.depotFuel} 燃料</button>}
      {here?.terrain === "camp" && <button type="button" disabled={busy || here.used} onClick={() => onAction({ kind: "shelter" })} className={button}>营地取暖 · +{Math.min(6 - convoy.heat, convoy.shelterHeat)}</button>}
    </div>
    <p className="text-sm leading-relaxed text-[#b8cfdf]">每次行动消耗一回合。暴雪时，露天行动消耗 2 点热量，热量不足会损失药品。在起点、避风营、中继站和医院内可躲过暴雪。</p>
  </section>;
}
