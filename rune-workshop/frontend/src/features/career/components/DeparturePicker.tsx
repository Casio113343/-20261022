import { useState } from "react";
import { useCareer } from "../hooks/CareerProvider";
import { equipment } from "../objects/Career";
import type { CareerMode, Departure } from "../objects/Career";

export function useDeparture(mode: CareerMode) {
  const { profile } = useCareer();
  const [chosen, setChosen] = useState("");
  const choices = equipment.filter((perk) => perk.mode === mode && profile?.unlocked.includes(perk.id));
  const selected = choices.some((perk) => perk.id === chosen) ? chosen : "";
  const selection: Departure = selected ? { profileId: profile?.id, perk: selected } : {};
  return { choices, selected, setChosen, selection };
}

export function DeparturePicker({ departure, disabled }: Readonly<{
  departure: ReturnType<typeof useDeparture>; disabled: boolean;
}>) {
  if (departure.choices.length === 0) return null;
  return <label className="flex flex-wrap items-center gap-2 text-sm text-[#e2eaf1]">
    出发装备
    <select value={departure.selected} onChange={(event) => departure.setChosen(event.target.value)} disabled={disabled}
      className="rounded-md border border-[#698398] bg-[#192631] px-2 py-1.5 text-[#eff5fc]">
      <option value="">标准装备</option>
      {departure.choices.map((perk) => <option value={perk.id} key={perk.id}>{perk.name} · {perk.detail}</option>)}
    </select>
  </label>;
}
