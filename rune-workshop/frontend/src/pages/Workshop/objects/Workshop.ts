export type Element = "fire" | "cold";
export type Art = "source" | "split" | "merge" | "convert" | "gate" | "pump";
export type Port = Readonly<{ node: string; index: number }>;
export type Wire = Readonly<{ from: Port; to: Port }>;
export type Circuit = Readonly<{
  wires: readonly Wire[];
  splits: Readonly<Record<string, number>>;
}>;
export type Device = Readonly<{
  id: string;
  name: string;
  art: Art;
  detail: string;
  fixed: boolean;
  inputs: readonly Element[];
  outputs: readonly Element[];
  x: number;
  y: number;
}>;
export type Level = Readonly<{ id: number; name: string; description: string; nodes: readonly Device[] }>;
export type Flow = Readonly<{ wire: Wire; amount: number; element: Element }>;
export type Goal = Readonly<{ node: string; received: number; required: number }>;
export type PlayResult = Readonly<{
  status: "invalid" | "short" | "cleared";
  code: string | null;
  message: string;
  node: string | null;
  flows: readonly Flow[];
  goals: readonly Goal[];
}>;
export type Hint = Readonly<{ message: string; solution: Circuit | null }>;
