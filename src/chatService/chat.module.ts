import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { ChatRepoService } from "@/src/chatService/adapters/drivens/chatRepo.service";
import { ChatController } from "@/src/chatService/adapters/drivers/chat.controller";
import { compose } from "@/src/chatService/app/compositionRoot";
import { Conversation } from "@/src/chatService/entities/conversation.entity";
import { Message } from "@/src/chatService/entities/message.entity";
import { FOR_MANAGING_CHAT } from "@/src/chatService/tokens";

@Module({
  imports: [TypeOrmModule.forFeature([Conversation, Message])],
  controllers: [ChatController],
  providers: [
    ChatRepoService,
    {
      provide: FOR_MANAGING_CHAT,
      inject: [ChatRepoService],
      useFactory: (repo: ChatRepoService) => compose(repo),
    },
  ],
  exports: [TypeOrmModule],
})
export class ChatModule {}
