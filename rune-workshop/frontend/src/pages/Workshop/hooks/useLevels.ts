import { useEffect, useState } from "react";
import { listLevels } from "../../../apis/runes/ListLevelsMessage";
import type { Level } from "../objects/Workshop";

type Status =
  | { kind: "loading" }
  | { kind: "ready"; levels: readonly Level[] }
  | { kind: "error"; message: string };

export function useLevels() {
  const [status, setStatus] = useState<Status>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void listLevels(controller.signal).then((levels) => {
      if (controller.signal.aborted) return;
      setStatus(levels.length ? { kind: "ready", levels } : { kind: "error", message: "工坊还没有可用关卡。" });
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) {
        setStatus({ kind: "error", message: error instanceof Error ? error.message : "无法连接工坊服务。" });
      }
    });
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setStatus({ kind: "loading" });
    setAttempt((previous) => previous + 1);
  }

  return { status, retry };
}
