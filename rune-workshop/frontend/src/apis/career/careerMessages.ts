import type { Career, CareerMode } from "../../features/career/objects/Career";

type Message = "StartCareerMessage" | "OpenCareerMessage" | "RegisterOutcomeMessage";
type Reply = Readonly<{ profile: Career | null; message: string | null; registered: boolean | null }>;

async function send(message: Message, body: unknown, signal?: AbortSignal): Promise<Reply> {
  const route = message.replace(/Message$/, "").toLowerCase();
  const response = await fetch(`/api/career/${route}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!response.ok) throw new Error("成长档案暂不可用，请稍后重试。");
  return response.json() as Promise<Reply>;
}

export const startCareer = () => send("StartCareerMessage", {});
export const openCareer = (id: string, signal: AbortSignal) => send("OpenCareerMessage", { id }, signal);
export const registerOutcome = (profileId: string, mode: CareerMode, runId: string) =>
  send("RegisterOutcomeMessage", { profileId, mode, runId });
