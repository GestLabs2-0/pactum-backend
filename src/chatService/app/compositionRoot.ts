import { ChatCore } from "@/src/chatService/app/chatCore";
import type { ForChatRepo } from "@/src/chatService/ports/drivens/ForChatRepo";

export function compose(repo: ForChatRepo): ChatCore {
  return new ChatCore(repo);
}
