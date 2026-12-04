import type { Level } from "../../pages/Workshop/objects/Workshop";
import { sendMessage } from "./sendMessage";

export function listLevels(signal: AbortSignal): Promise<readonly Level[]> {
  return sendMessage("ListLevelsMessage", {}, signal);
}
