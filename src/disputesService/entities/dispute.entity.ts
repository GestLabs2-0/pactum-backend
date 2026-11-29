import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { BaseEntity } from "@/shared/entities/base.entity";
import { Agreement } from "@/src/agreementsService/entities/agreement.entity";
import { DateRangeAgreement } from "@/src/agreementsService/entities/dateRangeAgreement.entity";

export type DisputeResolutionMode =
  | "Integrator"
  | "P2P"
  | "JuryPool"
  | "DecentralizedJury";
export type DisputeStatus =
  | "Open"
  | "OpenP2P"
  | "PendingIntegrator"
  | "VrfPending"
  | "Voting"
  | "Resolved"
  | "Escalated";

@Entity("disputes")
export class Dispute extends BaseEntity {
  @Column({ type: "uuid", nullable: true, name: "agreement_id" })
  agreementId!: string | null;

  @ManyToOne(() => Agreement, { nullable: true })
  @JoinColumn({ name: "agreement_id" })
  agreement!: Agreement | null;

  @Column({ type: "uuid", nullable: true, name: "date_range_agreement_id" })
  dateRangeAgreementId!: string | null;

  @ManyToOne(() => DateRangeAgreement, { nullable: true })
  @JoinColumn({ name: "date_range_agreement_id" })
  dateRangeAgreement!: DateRangeAgreement | null;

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
