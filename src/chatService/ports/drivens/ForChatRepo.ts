import type { Message } from "@/src/chatService/entities/message.entity";

export interface ForChatRepo {
  findMessagesByDispute(disputeId: string): Promise<Message[]>;
}
