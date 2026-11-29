import type { Message } from "@/src/chatService/entities/message.entity";

export interface ForManagingChat {
  getMessagesByDispute(disputeId: string): Promise<Message[]>;
}
