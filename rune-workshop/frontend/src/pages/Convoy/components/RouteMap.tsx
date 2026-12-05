import { adjacent, samePosition, terrainMarks, tileLabel } from "../functions/map";
import type { Convoy, Tile } from "../objects/Convoy";

type Props = Readonly<{ convoy: Convoy; selected: Tile; onSelect: (tile: Tile) => void }>;

export function RouteMap({ convoy, selected, onSelect }: Props) {
  return <section aria-label="护送路线图" className="overflow-hidden rounded-2xl border border-[#536172] bg-[#18222f]">
    <div className="relative isolate p-2 sm:p-4">
      <img src="/art/convoy-pass.jpg" alt="" className="absolute inset-0 -z-20 size-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-[#101a26]/45" />
      <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
        {convoy.tiles.map((tile) => {
          const { position, terrain } = tile;
          const current = samePosition(position, convoy.position);
          const target = samePosition(position, selected.position);
          const nearby = adjacent(position, convoy.position) && terrain !== "blocked";
          const label = tileLabel(tile);
          const base = terrain === "blocked" ? "border-[#263748] bg-[#101a29]/85 text-[#889eb2]"
            : terrain === "ice" ? "border-[#779faf] bg-[#24495b]/90 text-[#def7ff]"
            : terrain === "camp" || terrain === "depot" || terrain === "hospital" ? "border-[#a78c65] bg-[#433a32]/95 text-[#ffdfaf]"
            : "border-[#60768a] bg-[#1f3344]/90 text-[#e5eef5]";
          return <button key={`${position.x},${position.y}`} type="button" aria-pressed={target}
            aria-label={`${position.x + 1},${position.y + 1} ${label}${current ? " · 车队位置" : ""}`}
            onClick={() => onSelect(tile)}
            className={`relative grid min-h-12 content-center justify-items-center gap-0.5 rounded-md border px-0.5 py-1 text-center leading-none transition hover:brightness-125 sm:min-h-17 ${base}
              ${current ? "ring-2 ring-amber-300" : target ? "ring-2 ring-cyan-200" : nearby ? "brightness-110" : ""}`}>
            <span aria-hidden="true" className={`text-base sm:text-xl ${current ? "text-[#ffdc9c]" : ""}`}>{current ? "▸" : terrainMarks[terrain]}</span>
            <span className="hidden text-xs sm:block">{current ? "车队" : label}</span>
          </button>;
        })}
      </div>
    </div>
    <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-[#536172] p-3 text-sm text-[#c1d0dd]">
      <span>雪路 1 燃料</span><span>深雪 2 燃料</span><span>◇ 冰面可勘测</span><span>⌂ 遮蔽点可避雪</span>
    </div>
  </section>;
}
