export type CareerMode = "city" | "convoy";

export type CareerRecord = Readonly<{ mode: CareerMode; title: string; xp: number }>;

export type Career = Readonly<{
  id: string; level: number; title: string; cityXp: number; convoyXp: number;
  totalXp: number; unlocked: readonly string[]; records: readonly CareerRecord[];
}>;

export type Departure = Readonly<{ profileId?: string; perk?: string }>;

export const equipment = [
  { id: "coal", mode: "city", name: "煤晶储备", detail: "开局 +1 枚煤晶", threshold: 2 },
  { id: "ward", mode: "city", name: "医疗预案", detail: "开局 +1 份医院储备", threshold: 5 },
  { id: "fuel", mode: "convoy", name: "备用油桶", detail: "开局 +1 点燃料", threshold: 2 },
  { id: "lining", mode: "convoy", name: "隔热衬层", detail: "开局 +1 点热量", threshold: 5 },
] as const;
