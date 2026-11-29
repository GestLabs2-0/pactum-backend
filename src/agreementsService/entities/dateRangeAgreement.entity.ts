import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { BaseEntity } from "@/shared/entities/base.entity";
import { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import { MarketplaceClient } from "@/src/marketplacesService/entities/marketplaceClient.entity";
import { MarketplaceProvider } from "@/src/marketplacesService/entities/marketplaceProvider.entity";
import { Offer } from "@/src/offersService/entities/offer.entity";

export type DateRangeAgreementStatus =
  | "Pending"
  | "Accepted"
  | "Active"
  | "Completed"
  | "Released"
  | "Disputed"
  | "Cancelled";

@Entity("date_range_agreements")
export class DateRangeAgreement extends BaseEntity {
  @Column({ type: "uuid", name: "marketplace_id" })
  marketplaceId!: string;

  @ManyToOne(() => Marketplace)
  @JoinColumn({ name: "marketplace_id" })
  marketplace!: Marketplace;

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

  @Column({
    type: "varchar",
    length: 44,
    unique: true,
    nullable: true,
    name: "vault_pda",
  })
  vaultPda!: string | null;

  @Column({ type: "bigint", name: "check_in" })
  checkIn!: string;

  @Column({ type: "bigint", name: "check_out" })
  checkOut!: string;

  @Column({ type: "bigint", name: "total_amount" })
  totalAmount!: string;

  @Column({ type: "bigint", default: "0", name: "provider_bond" })
  providerBond!: string;

  @Column({ type: "bigint", default: "0", name: "client_bond" })
  clientBond!: string;

  @Column({ type: "jsonb", nullable: true, name: "cancellation_policy" })
  cancellationPolicy!: Record<string, unknown> | null;

  @Column({
    type: "smallint",
    default: 0,
    name: "provider_cancellation_penalty_pct",
  })
  providerCancellationPenaltyPct!: number;

  @Column({ type: "varchar", length: 16 })
  status!: DateRangeAgreementStatus;

  @Column({ type: "boolean", default: false, name: "client_reviewed" })
  clientReviewed!: boolean;

  @Column({ type: "boolean", default: false, name: "provider_reviewed" })
  providerReviewed!: boolean;
}
