import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { Message } from "@/src/chatService/entities/message.entity";
import type { ForChatRepo } from "@/src/chatService/ports/drivens/ForChatRepo";

@Injectable()
export class ChatRepoService implements ForChatRepo {
  constructor(
    @InjectRepository(Message)
    private readonly messageRepo: Repository<Message>,
  ) {}

  findMessagesByDispute(disputeId: string): Promise<Message[]> {
    return this.messageRepo.find({
      where: { disputeId },
      order: { createdAt: "ASC" },
    });
  }
}
