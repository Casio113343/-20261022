import type { Action, Convoy } from "../../pages/Convoy/objects/Convoy";
import type { Departure } from "../../features/career/objects/Career";

type Message = "StartConvoyMessage" | "OpenConvoyMessage" | "ActConvoyMessage";
type Reply = Readonly<{ convoy: Convoy | null; error: string | null }>;

async function send(message: Message, body: unknown, signal?: AbortSignal): Promise<Reply> {
  const route = message.replace(/Message$/, "").toLowerCase();
  const response = await fetch(`/api/convoy/${route}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error("护送服务暂不可用，请稍后重试。");
  return response.json() as Promise<Reply>;
}
export const startConvoy = (departure: Departure) => send("StartConvoyMessage", departure);
export const openConvoy = (id: string, signal: AbortSignal) => send("OpenConvoyMessage", { id }, signal);
export const actConvoy = (convoy: Convoy, action: Action) =>
  send("ActConvoyMessage", { id: convoy.id, version: convoy.version, action });
