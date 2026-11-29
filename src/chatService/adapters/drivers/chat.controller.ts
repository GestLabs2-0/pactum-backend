import { Controller, Inject } from "@nestjs/common";

import type { ForManagingChat } from "@/src/chatService/ports/drivers/ForManagingChat";
import { FOR_MANAGING_CHAT } from "@/src/chatService/tokens";

@Controller("chat")
export class ChatController {
  constructor(
    @Inject(FOR_MANAGING_CHAT)
    readonly _chat: ForManagingChat,
  ) {}
}
