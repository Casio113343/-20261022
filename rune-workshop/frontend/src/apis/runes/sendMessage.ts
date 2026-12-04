type Message = "ListLevelsMessage" | "RunCircuitMessage" | "GetHintMessage";

export async function sendMessage<T>(message: Message, body: unknown, signal?: AbortSignal): Promise<T> {
  const route = message.replace(/Message$/, "").toLowerCase();
  const response = await fetch(`/api/${route}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!response.ok) throw new Error(`工坊服务暂不可用（${response.status}）。请确认 Scala 后端已启动。`);
  return response.json() as Promise<T>;
}
