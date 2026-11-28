import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { BaseEntity } from "@/shared/entities/base.entity";
import { Agreement } from "@/src/agreementsService/entities/agreement.entity";

export type DisputeResolutionMode = "P2P" | "JuryPool";
export type DisputeStatus = "Open" | "Resolved" | "Escalated";

@Entity("disputes")
export class Dispute extends BaseEntity {
  @Column({ type: "uuid", name: "agreement_id" })
  agreementId!: string;

  @ManyToOne(() => Agreement)
  @JoinColumn({ name: "agreement_id" })
  agreement!: Agreement;

  @Column({ type: "varchar", length: 44, unique: true })
  pda!: string;

  @Column({ type: "varchar", length: 24 })
  mode!: DisputeResolutionMode;

  @Column({ type: "varchar", length: 24, default: "Open" })
  status!: DisputeStatus;

  @Column({ type: "varchar", length: 44, name: "initiator_wallet" })
  initiatorWallet!: string;

  @Column({ type: "text" })
  reason!: string;
}
