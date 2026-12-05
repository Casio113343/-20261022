import { useEffect, useState } from "react";
import { actConvoy, openConvoy, startConvoy } from "../../../apis/convoy/convoyMessages";
import type { Action, Convoy } from "../objects/Convoy";
import type { Departure } from "../../../features/career/objects/Career";

const saveKey = "rune-convoy:active";
type View = { kind: "loading" } | { kind: "landing" } | { kind: "unavailable" } | { kind: "ready"; convoy: Convoy };

function savedId(): string | null {
  try { return localStorage.getItem(saveKey); } catch { return null; }
}
function remember(id: string) {
  try { localStorage.setItem(saveKey, id); } catch { /* 当前页面仍可继续行程。 */ }
}

export function useConvoy() {
  const [view, setView] = useState<View>({ kind: "loading" });
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const id = savedId();
    if (!id) { setView({ kind: "landing" }); return; }
    const controller = new AbortController();
    void openConvoy(id, controller.signal).then((reply) => {
      if (controller.signal.aborted) return;
      setError(reply.error ?? undefined);
      setView(reply.convoy ? { kind: "ready", convoy: reply.convoy } : { kind: "landing" });
    }).catch(() => {
      if (!controller.signal.aborted) setView({ kind: "unavailable" });
    });
    return () => controller.abort();
  }, [retryKey]);

  async function perform(task: () => Promise<Awaited<ReturnType<typeof startConvoy>>>) {
    setBusy(true);
    setError(undefined);
    try {
      const reply = await task();
      if (reply.convoy) {
        remember(reply.convoy.id);
        setView({ kind: "ready", convoy: reply.convoy });
      }
      setError(reply.error ?? undefined);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "护送请求失败。");
    } finally { setBusy(false); }
  }

  function retry() {
    setView({ kind: "loading" });
    setRetryKey((current) => current + 1);
  }

  return { view, busy, error, retry, start: (departure: Departure = {}) => perform(() => startConvoy(departure)),
    act: (convoy: Convoy, action: Action) => perform(() => actConvoy(convoy, action)) };
}
