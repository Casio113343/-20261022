import type { Day, Plan, Reading, Zone } from "../objects/City";

export const districts = [
  { id: "hospital", name: "曙灯医院", element: "火能", x: 19, y: 53, art: "gate", role: "供热不足先消耗应急储备，耗尽后扣减城市韧性。" },
  { id: "pump", name: "北渠冷却站", element: "寒能", x: 50, y: 32, art: "pump", role: "停机后，下一天炉芯的基础火能减少 1 点。" },
  { id: "bridge", name: "霜河货运桥", element: "寒能", x: 77, y: 60, art: "gate", role: "第 2、4 天需保持桥梁通行，才能接收入库的煤晶。" },
] as const satisfies readonly { id: Zone; name: string; element: string; x: number; y: number; art: string; role: string }[];

export function budget(day: Day, plan: Plan) {
  const fire = day.spec.fire + (plan.useFuel ? 2 : 0);
  const toConvert = fire - plan.hospitalFire;
  const converted = Math.max(0, toConvert - day.spec.loss);
  const available = converted - plan.batteryChange;
  return { fire, toConvert, converted, available, bridge: available - plan.pumpCold };
}

export function normalizePlan(day: Day, plan: Plan): Plan {
  const fire = day.spec.fire + (plan.useFuel ? 2 : 0);
  const hospitalFire = Math.min(fire, Math.max(0, plan.hospitalFire));
  const converted = Math.max(0, fire - hospitalFire - day.spec.loss);
  const batteryChange = Math.min(converted, 2 - day.spec.battery, Math.max(-day.spec.battery, plan.batteryChange));
  return { ...plan, hospitalFire, batteryChange, pumpCold: Math.min(converted - batteryChange, Math.max(0, plan.pumpCold)) };
}

export function defaultPlan(day: Day): Plan {
  return normalizePlan(day, { hospitalFire: day.spec.hospital, pumpCold: day.spec.pump, batteryChange: 0, useFuel: false });
}

export function reportLabel(reading: Reading, day: Day): string {
  const count = districts.filter((district) => reading[district.id] >= day.spec[district.id]).length;
  return `${count} / 3 座设施达标`;
}
