export type Position = Readonly<{ x: number; y: number }>;
export type Terrain = "road" | "snow" | "ice" | "camp" | "depot" | "start" | "hospital" | "blocked";
export type Action =
  | Readonly<{ kind: "move" | "scout"; target: Position }>
  | Readonly<{ kind: "resupply" | "shelter" }>;
export type Tile = Readonly<{ position: Position; terrain: Terrain; ice: "fragile" | "sound" | null; used: boolean }>;
export type Convoy = Readonly<{
  id: string; position: Position; version: number; fuel: number; heat: number; hull: number; cargo: number;
  stage: "travel" | "delivered" | "lost"; weather: string; deadline: number; tiles: readonly Tile[]; log: readonly string[];
  depotFuel: number; shelterHeat: number;
}>;
