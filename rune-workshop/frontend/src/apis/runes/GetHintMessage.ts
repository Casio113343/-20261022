import type { Hint } from "../../pages/Workshop/objects/Workshop";
import { sendMessage } from "./sendMessage";

export function getHint(level: number): Promise<Hint> {
  return sendMessage("GetHintMessage", { level });
}
