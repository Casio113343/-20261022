import type { Circuit, Hint } from "../../pages/Workshop/objects/Workshop";
import { sendMessage } from "./sendMessage";

export function getHint(level: number, circuit: Circuit, detailed: boolean): Promise<Hint> {
  return sendMessage("GetHintMessage", { level, circuit, detailed });
}
