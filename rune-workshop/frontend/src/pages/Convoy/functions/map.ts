import type { Position, Terrain, Tile } from "../objects/Convoy";

export const terrainNames: Readonly<Record<Terrain, string>> = {
  road: "雪路", snow: "深雪", ice: "冰面", camp: "避风营", depot: "中继站",
  start: "货运桥", hospital: "曙灯医院", blocked: "断水道",
};
export const terrainMarks: Readonly<Record<Terrain, string>> = {
  road: "·", snow: "✧", ice: "◇", camp: "⌂", depot: "▣", start: "▰", hospital: "✚", blocked: "×",
};
export function samePosition(a: Position, b: Position): boolean {
  return a.x === b.x && a.y === b.y;
}
export function adjacent(a: Position, b: Position): boolean {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
}
export function tileLabel(tile: Tile): string {
  if (tile.terrain === "ice") return tile.ice === "fragile" ? "薄冰" : tile.ice === "sound" ? "厚冰" : "未测冰面";
  return terrainNames[tile.terrain];
}
