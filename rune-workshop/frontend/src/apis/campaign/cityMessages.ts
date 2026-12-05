import type { Assessment, City, Plan, TurnRecord } from "../../pages/City/objects/City";
import type { Departure } from "../../features/career/objects/Career";

type CityReply = Readonly<{ city: City | null; error: string | null }>;
export type TurnReply = CityReply & Readonly<{ record: TurnRecord | null }>;
type AdviceReply = Readonly<{ assessment: Assessment | null; error: string | null }>;
type Message = "StartCityMessage" | "StartPressureCityMessage" | "OpenCityMessage" | "PreviewTurnMessage" | "DeployTurnMessage" | "AdviseCityMessage";

async function send<T>(message: Message, data: unknown, signal?: AbortSignal): Promise<T> {
  const route = message.replace(/Message$/, "").toLowerCase();
  const response = await fetch(`/api/city/${route}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data), signal,
  });
  if (!response.ok) throw new Error(`战役服务暂不可用（${response.status}）。`);
  return response.json() as Promise<T>;
}

export function startCity(pressure: boolean, departure: Departure): Promise<CityReply> {
  return send(pressure ? "StartPressureCityMessage" : "StartCityMessage", departure);
}
export function openCity(id: string, signal: AbortSignal): Promise<CityReply> {
  return send("OpenCityMessage", { id }, signal);
}
export function previewTurn(city: City, plan: Plan): Promise<TurnReply> {
  return send("PreviewTurnMessage", { id: city.id, version: city.state.version, plan });
}
export function deployTurn(city: City, plan: Plan): Promise<TurnReply> {
  return send("DeployTurnMessage", { id: city.id, version: city.state.version, plan });
}
export function adviseCity(id: string): Promise<AdviceReply> {
  return send("AdviseCityMessage", { id });
}
