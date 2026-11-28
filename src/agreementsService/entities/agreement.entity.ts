import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { BaseEntity } from "@/shared/entities/base.entity";
import { MarketplaceClient } from "@/src/marketplacesService/entities/marketplaceClient.entity";
import { MarketplaceProvider } from "@/src/marketplacesService/entities/marketplaceProvider.entity";
import { Offer } from "@/src/offersService/entities/offer.entity";

export type AgreementStatus =
  | "Pending"
  | "Funded"
  | "Submitted"
  | "Completed"
  | "Disputed"
  | "Cancelled";

export interface DeliverableNote {
  url?: string;
  summary?: string;
}

@Entity("agreements")
export class Agreement extends BaseEntity {
  @Column({ type: "uuid", name: "offer_id" })
  offerId!: string;

  @ManyToOne(() => Offer)
  @JoinColumn({ name: "offer_id" })
  offer!: Offer;

  @Column({ type: "uuid", name: "marketplace_client_id" })
  marketplaceClientId!: string;

  @ManyToOne(() => MarketplaceClient)
  @JoinColumn({ name: "marketplace_client_id" })
  marketplaceClient!: MarketplaceClient;

  @Column({ type: "uuid", name: "marketplace_provider_id" })
  marketplaceProviderId!: string;

  @ManyToOne(() => MarketplaceProvider)
  @JoinColumn({ name: "marketplace_provider_id" })
  marketplaceProvider!: MarketplaceProvider;

  @Column({ type: "varchar", length: 44, unique: true })
  pda!: string;

  @Column({ type: "varchar", length: 44, unique: true, name: "vault_pda" })
  vaultPda!: string;

  @Column({ type: "bigint" })
  nonce!: string;

  @Column({ type: "bigint", name: "total_amount" })
  totalAmount!: string;

  @Column({ type: "bigint", default: "0", name: "provider_bond" })
  providerBond!: string;

  @Column({ type: "bigint", default: "0", name: "client_bond" })
  clientBond!: string;

  @Column({ type: "bigint", default: "0", name: "released_amount" })
  releasedAmount!: string;

  @Column({ type: "varchar", length: 16 })
  status!: AgreementStatus;

  @Column({
    type: "varchar",
    length: 64,
    nullable: true,
    name: "deliverable_hash",
  })
  deliverableHash!: string | null;

  @Column({ type: "jsonb", nullable: true, name: "deliverable_note" })
  deliverableNote!: DeliverableNote | null;

  @Column({ type: "varchar", length: 64, name: "state_hash" })
  stateHash!: string;

  @Column({ type: "boolean", default: false, name: "client_reviewed" })
  clientReviewed!: boolean;

  @Column({ type: "boolean", default: false, name: "provider_reviewed" })
  providerReviewed!: boolean;
}
