import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { BaseEntity } from "@/shared/entities/base.entity";
import { Dispute } from "@/src/disputesService/entities/dispute.entity";

@Entity("conversations")
export class Conversation extends BaseEntity {
  @Column({ type: "uuid", name: "dispute_id" })
  disputeId!: string;

  @ManyToOne(() => Dispute)
  @JoinColumn({ name: "dispute_id" })
  dispute!: Dispute;
}
