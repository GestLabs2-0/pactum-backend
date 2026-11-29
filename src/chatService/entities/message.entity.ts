import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { BaseEntity } from "@/shared/entities/base.entity";
import { Conversation } from "@/src/chatService/entities/conversation.entity";
import { Dispute } from "@/src/disputesService/entities/dispute.entity";

@Entity("messages")
export class Message extends BaseEntity {
  @Column({ type: "uuid", name: "conversation_id" })
  conversationId!: string;

  @ManyToOne(() => Conversation)
  @JoinColumn({ name: "conversation_id" })
  conversation!: Conversation;

  @Column({ type: "uuid", name: "dispute_id" })
  disputeId!: string;

  @ManyToOne(() => Dispute)
  @JoinColumn({ name: "dispute_id" })
  dispute!: Dispute;

  @Column({ type: "varchar", length: 44, name: "sender_wallet" })
  senderWallet!: string;

  @Column({ type: "text" })
  body!: string;
}
