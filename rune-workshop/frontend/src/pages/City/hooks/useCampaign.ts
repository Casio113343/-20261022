import { useEffect, useState } from "react";
import { adviseCity, deployTurn, openCity, previewTurn, startCity } from "../../../apis/campaign/cityMessages";
import type { Assessment, City, Plan, TurnRecord } from "../objects/City";
import type { Departure } from "../../../features/career/objects/Career";

const saveKey = "rune-city:active";
type Screen =
  | { kind: "opening" }
  | { kind: "landing" }
  | { kind: "unavailable" }
  | { kind: "ready"; city: City };
type Action = "start" | "preview" | "deploy" | "advice";

function readSave(): string | null {
  try { return localStorage.getItem(saveKey); } catch { return null; }
}
function remember(id: string) {
  try { localStorage.setItem(saveKey, id); } catch { /* 当前页面可继续游玩。 */ }
}

export function useCampaign() {
  const [screen, setScreen] = useState<Screen>({ kind: "opening" });
  const [busy, setBusy] = useState<Action | null>(null);
  const [error, setError] = useState<string>();
  const [preview, setPreview] = useState<TurnRecord>();
  const [assessment, setAssessment] = useState<Assessment>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const token = readSave();
    if (!token) { setScreen({ kind: "landing" }); return; }
    const controller = new AbortController();
    void openCity(token, controller.signal).then((reply) => {
      if (controller.signal.aborted) return;
      setScreen(reply.city ? { kind: "ready", city: reply.city } : { kind: "landing" });
      setError(reply.error ?? undefined);
    }).catch(() => {
      if (!controller.signal.aborted) {
        setScreen({ kind: "unavailable" });
        setError("暂时无法读取存档，请重新连接。");
      }
    });
    return () => controller.abort();
  }, [attempt]);

  function clearPreview() {
    setPreview(undefined);
    setError(undefined);
  }

  async function perform(action: Action, work: () => Promise<void>) {
    setBusy(action);
    setError(undefined);
    try { await work(); } catch (problem) {
      setError(problem instanceof Error ? problem.message : "请求失败，请重试。");
    } finally { setBusy(null); }
  }

  function start(pressure = false, departure: Departure = {}) {
    return perform("start", async () => {
      const reply = await startCity(pressure, departure);
      if (!reply.city) throw new Error(reply.error ?? "无法开启战役。");
      remember(reply.city.id);
      setPreview(undefined);
      setAssessment(undefined);
      setScreen({ kind: "ready", city: reply.city });
    });
  }

  function turn(city: City, plan: Plan, deploy: boolean) {
    return perform(deploy ? "deploy" : "preview", async () => {
      const reply = await (deploy ? deployTurn(city, plan) : previewTurn(city, plan));
      if (reply.city) setScreen({ kind: "ready", city: reply.city });
      setPreview(reply.record && !deploy ? reply.record : undefined);
      if (reply.city && reply.city.state.version !== city.state.version) setAssessment(undefined);
      if (reply.error) setError(reply.error);
    });
  }

  function suggest(city: City) {
    return perform("advice", async () => {
      const reply = await adviseCity(city.id);
      if (reply.error) throw new Error(reply.error);
      setAssessment(reply.assessment ?? undefined);
    });
  }

  function retry() {
    setScreen({ kind: "opening" });
    setError(undefined);
    setAttempt((value) => value + 1);
  }

  return { screen, busy, error, preview, assessment, clearPreview, start, turn, suggest, retry };
}
