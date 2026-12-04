export type DispatchSpec = Readonly<{
  fire: number; loss: number; battery: number; fuel: number;
  hospital: number; pump: number; bridge: number;
  wear?: number | null;
}>;
export type ConverterMode = "overdrive" | "service";
export type Plan = Readonly<{
  hospitalFire: number; pumpCold: number; batteryChange: number; useFuel: boolean;
  converter?: ConverterMode | null;
}>;
export type Reading = Readonly<{
  hospital: number; pump: number; bridge: number; converted: number; battery: number; fuelSpent: number;
  wear?: number | null;
}>;
export type Day = Readonly<{ number: number; name: string; event: string; spec: DispatchSpec }>;
export type TurnRecord = Readonly<{ day: Day; plan: Plan; reading: Reading; effects: readonly string[] }>;
export type City = Readonly<{
  id: string;
  stage: "planning" | "saved" | "evacuated" | "lost";
  maximumDay: number;
  day: Day | null;
  state: Readonly<{
    version: number; integrity: number; wardReserve: number; battery: number; fuel: number;
    hospitalOnline: boolean; pumpOnline: boolean; bridgeOnline: boolean;
    wear?: number | null;
    history: readonly TurnRecord[];
  }>;
}>;
export type Advice = Readonly<{ label: string; plan: Plan; reading: Reading }>;
export type Zone = "hospital" | "pump" | "bridge";
