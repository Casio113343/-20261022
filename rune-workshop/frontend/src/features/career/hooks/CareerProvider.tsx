import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { openCareer, registerOutcome, startCareer } from "../../../apis/career/careerMessages";
import type { Career, CareerMode } from "../objects/Career";

const storageKey = "rune-career:active";
function savedCareer(): string | null {
  try { return localStorage.getItem(storageKey); } catch { return null; }
}
function saveCareer(id: string) {
  try { localStorage.setItem(storageKey, id); } catch { /* 当前会话仍可使用档案。 */ }
}

function useCareerController() {
  const [profile, setProfile] = useState<Career>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const id = savedCareer();
    if (!id) { setLoading(false); return; }
    const controller = new AbortController();
    void openCareer(id, controller.signal).then((reply) => {
      if (controller.signal.aborted) return;
      setProfile(reply.profile ?? undefined);
      setError(reply.profile ? undefined : reply.message ?? "档案不可用。");
    }).catch((failure: unknown) => {
      if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : "无法读取成长档案。");
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setError(undefined);
    setLoading(true);
    setAttempt((value) => value + 1);
  }

  async function ensureProfile(): Promise<Career> {
    if (profile) return profile;
    const stored = savedCareer();
    if (stored) {
      const saved = await openCareer(stored, new AbortController().signal);
      if (!saved.profile) throw new Error(saved.message ?? "无法读取原成长档案。");
      setProfile(saved.profile);
      return saved.profile;
    }
    const reply = await startCareer();
    if (!reply.profile) throw new Error(reply.message ?? "无法建立成长档案。");
    saveCareer(reply.profile.id);
    setProfile(reply.profile);
    return reply.profile;
  }

  async function perform<T>(work: () => Promise<T>): Promise<T | undefined> {
    setBusy(true);
    setError(undefined);
    try { return await work(); }
    catch (failure) {
      setError(failure instanceof Error ? failure.message : "操作失败，请重试。");
      return undefined;
    } finally { setBusy(false); }
  }

  function create() { return perform(ensureProfile); }

  function record(mode: CareerMode, id: string) {
    return perform(async () => {
      const owner = await ensureProfile();
      const reply = await registerOutcome(owner.id, mode, id);
      if (!reply.profile) throw new Error(reply.message ?? "登记失败。");
      setProfile(reply.profile);
      if (reply.registered === null) throw new Error(reply.message ?? "登记失败。");
      return reply.message;
    });
  }

  return { profile, loading, busy, error, retry, create, record };
}

const CareerContext = createContext<ReturnType<typeof useCareerController> | null>(null);

export function CareerProvider({ children }: Readonly<{ children: ReactNode }>) {
  const controller = useCareerController();
  return <CareerContext.Provider value={controller}>{children}</CareerContext.Provider>;
}

export function useCareer() {
  const context = useContext(CareerContext);
  if (!context) throw new Error("缺少成长档案上下文。");
  return context;
}
