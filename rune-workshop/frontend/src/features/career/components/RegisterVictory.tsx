import { useState } from "react";
import { useCareer } from "../hooks/CareerProvider";
import type { CareerMode } from "../objects/Career";

export function RegisterVictory({ mode, id }: Readonly<{ mode: CareerMode; id: string }>) {
  const career = useCareer();
  const [message, setMessage] = useState<string>();
  return <div className="mt-3 space-y-2">
    {message ? <p role="status" className="text-sm text-emerald-200">{message}</p> :
      <button type="button" disabled={career.busy || career.loading}
        onClick={() => void career.record(mode, id).then((result) => setMessage(result ?? undefined))}
        className="rounded-md bg-[#efc38c] px-3 py-2 text-sm font-bold text-[#251a12]">
        {career.busy ? "正在核验战果…" : "登记战果并领取经验"}
      </button>}
    {!message && career.error && <p role="alert" className="text-sm text-orange-200">{career.error}</p>}
    <a href="#career" className="block text-sm text-cyan-200 hover:underline">查看成长档案</a>
  </div>;
}
