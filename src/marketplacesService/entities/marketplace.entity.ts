import { Column, Entity } from "typeorm";

import { BaseEntity } from "@/shared/entities/base.entity";

export type DisputeMode =
  | "IntegratorOnly"
  | "ArbiterOnly"
  | "DecentralizedJury"
  | "Hybrid";
export type IntegratorPolicy =
  | "Permissionless"
  | "CommitteeApproval"
  | "KybAndCommittee";

@Entity("marketplaces")
export class Marketplace extends BaseEntity {
  @Column({ type: "bigint", unique: true, name: "market_id" })
  marketId!: string;

  @Column({ type: "varchar", length: 44, unique: true })
  pda!: string;

  @Column({ type: "varchar", length: 30 })
  name!: string;

  @Column({ type: "varchar", length: 44 })
  committee!: string;

  @Column({ type: "varchar", length: 24, name: "dispute_mode" })
  disputeMode!: DisputeMode;

  @Column({ type: "varchar", length: 24, name: "integrator_policy" })
  integratorPolicy!: IntegratorPolicy;

  @Column({ type: "boolean", default: false, name: "client_requires_kyc" })
  clientRequiresKyc!: boolean;

  @Column({ type: "bigint", default: "0", name: "min_jury_fee" })
  minJuryFee!: string;

  @Column({ type: "boolean", default: true, name: "is_active" })
  isActive!: boolean;
}
