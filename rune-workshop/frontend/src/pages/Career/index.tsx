import { useCareer } from "../../features/career/hooks/CareerProvider";
import { equipment } from "../../features/career/objects/Career";

export function CareerPage() {
  const career = useCareer();
  const { profile, busy, loading, error } = career;
  return <main className="min-h-screen bg-[#101921] text-[#e9f3f8]">
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-7">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#324551] py-4">
        <h1 className="font-display text-2xl font-bold text-[#f3c790]">救援队成长档案</h1>
        <nav aria-label="返回玩法" className="flex gap-2 text-sm">
          <a href="#" className="rounded border border-[#4a677a] px-3 py-1.5 hover:bg-white/10">寒潮战役</a>
          <a href="#convoy" className="rounded border border-[#4a677a] px-3 py-1.5 hover:bg-white/10">霜河护送</a>
        </nav>
      </header>
      {error && <p role="alert" className="mb-3 text-orange-200">{error} <button type="button" onClick={career.retry} className="underline">重试</button></p>}
      {loading ? <p role="status">正在读取成长档案…</p> : !profile ?
        <section className="space-y-3 rounded-xl border border-[#324551] bg-[#14202a] p-5">
          <h2 className="font-display text-xl font-bold">建立救援队档案</h2>
          <p className="text-[#b2c9da]">把两种玩法的胜利登记到一份档案，积累专精经验，解锁出发装备。</p>
          {!error && <button type="button" disabled={busy} onClick={() => void career.create()} className="rounded bg-[#efc38c] px-3 py-2 text-[#251a12]">建立档案</button>}
        </section> : <>
          <section className="mb-4 rounded-xl border border-[#324551] bg-[#14202a] p-5">
            <p className="text-sm text-[#b2c9da]">救援队等级 {profile.level}</p>
            <h2 className="my-2 font-display text-3xl font-bold text-[#f3c790]">{profile.title}</h2>
            <p className="text-sm text-[#b2c9da]">总经验 {profile.totalXp} · 距下一等级 {4 - profile.totalXp % 4} 点</p>
          </section>
          <div className="grid gap-3 sm:grid-cols-2">
            {(["city", "convoy"] as const).map((mode) => (
              <section key={mode} className="rounded-xl border border-[#324551] bg-[#14202a] p-5">
                <h2 className="font-display text-xl font-bold">{mode === "city" ? "符文调度专精" : "雪路护送专精"}</h2>
                <p className="my-2 text-sm text-[#b2c9da]">{mode === "city" ? profile.cityXp : profile.convoyXp} 点专精经验</p>
                <ul className="space-y-2">{equipment.filter((item) => item.mode === mode).map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-[#324551] py-2">
                    <div><p>{item.name}</p><p className="text-sm text-[#b2c9da]">{item.detail}</p></div>
                    <span className={profile.unlocked.includes(item.id) ? "text-sm text-emerald-300" : "text-sm text-[#b2c9da]"}>
                      {profile.unlocked.includes(item.id) ? "已解锁" : `${item.threshold} 点专精经验解锁`}
                    </span>
                  </li>
                ))}</ul>
              </section>
            ))}
          </div>
          <section className="mt-4 rounded-xl border border-[#324551] bg-[#14202a] p-5">
            <h2 className="mb-2 font-display text-xl font-bold">救援履历</h2>
            {profile.records.length ? <ul className="divide-y divide-[#324551]">
              {profile.records.map((record, index) => <li key={index} className="flex justify-between gap-3 py-2">
                <span>{record.title}</span><span className="text-[#f3c790]">+{record.xp} 经验</span>
              </li>)}
            </ul> : <p className="text-sm text-[#b2c9da]">取得胜利后，在结算页面登记第一份战果。</p>}
          </section>
        </>}
    </div>
  </main>;
}
