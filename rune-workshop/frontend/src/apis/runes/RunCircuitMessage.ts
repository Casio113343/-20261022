import type { Circuit, PlayResult } from "../../pages/Workshop/objects/Workshop";
import { sendMessage } from "./sendMessage";

export function runCircuit(level: number, circuit: Circuit): Promise<PlayResult> {
  return sendMessage("RunCircuitMessage", { level, circuit });
}
