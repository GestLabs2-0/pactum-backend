import type { ForChatRepo } from "@/src/chatService/ports/drivens/ForChatRepo";
import type { ForManagingChat } from "@/src/chatService/ports/drivers/ForManagingChat";

export class ChatCore implements ForManagingChat {
  constructor(private readonly repo: ForChatRepo) {}

  getMessagesByDispute(disputeId: string) {
    return this.repo.findMessagesByDispute(disputeId);
  }
}
