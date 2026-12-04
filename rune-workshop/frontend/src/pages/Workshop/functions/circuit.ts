import type { Device, Element, Port, Wire } from "../objects/Workshop";

export const elementName: Readonly<Record<Element, string>> = { fire: "火能", cold: "寒能" };
export const elementColor: Readonly<Record<Element, string>> = { fire: "#f2a75b", cold: "#68d8e3" };

export function samePort(a: Port, b: Port): boolean {
  return a.node === b.node && a.index === b.index;
}
export function wireKey(wire: Wire): string {
  return `${wire.from.node}:${wire.from.index}-${wire.to.node}:${wire.to.index}`;
}
export function canReach(wires: readonly Wire[], from: string, target: string, visited: readonly string[] = []): boolean {
  if (from === target) return true;
  if (visited.includes(from)) return false;
  return wires.some((wire) => wire.from.node === from && canReach(wires, wire.to.node, target, [...visited, from]));
}
export function portName(nodes: readonly Device[], port: Port, direction: "inputs" | "outputs"): string {
  const node = nodes.find((item) => item.id === port.node);
  return `${node?.name ?? port.node} ${direction === "inputs" ? "输入" : "输出"} ${port.index + 1}`;
}
