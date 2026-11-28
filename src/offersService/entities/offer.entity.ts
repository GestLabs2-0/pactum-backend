import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { BaseEntity } from "@/shared/entities/base.entity";
import { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import { MarketplaceProvider } from "@/src/marketplacesService/entities/marketplaceProvider.entity";

export type OfferPricingType = "Fixed";
export type OfferStatus = "Draft" | "Active" | "Closed";

export interface OfferMetadata {
  title: string;
  summary: string;
  category: string;
  deliverables: string[];
  tags: string[];
  imageUrl?: string;
}

@Entity("offers")
export class Offer extends BaseEntity {
  @Column({ type: "uuid", name: "marketplace_provider_id" })
  marketplaceProviderId!: string;

  @ManyToOne(() => MarketplaceProvider)
  @JoinColumn({ name: "marketplace_provider_id" })
  marketplaceProvider!: MarketplaceProvider;

  @Column({ type: "uuid", name: "marketplace_id" })
  marketplaceId!: string;

  @ManyToOne(() => Marketplace)
  @JoinColumn({ name: "marketplace_id" })
  marketplace!: Marketplace;

  @Column({ type: "integer", nullable: true, name: "offer_id" })
  offerId!: number | null;

  @Column({ type: "varchar", length: 44, unique: true, nullable: true })
  pda!: string | null;

  @Column({ type: "varchar", length: 16, name: "pricing_type" })
  pricingType!: OfferPricingType;

  @Column({ type: "bigint", name: "base_price" })
  basePrice!: string;

  @Column({ type: "bigint", default: "0", name: "provider_bond" })
  providerBond!: string;

  @Column({ type: "bigint", default: "0", name: "required_client_bond" })
  requiredClientBond!: string;

  @Column({ type: "bigint", name: "approval_window_secs" })
  approvalWindowSecs!: string;

  @Column({ type: "bigint", default: "0", name: "jury_fee" })
  juryFee!: string;

  @Column({ type: "varchar", length: 64, name: "content_ref" })
  contentRef!: string;

  @Column({ type: "varchar", length: 64, name: "state_hash" })
  stateHash!: string;

  @Column({ type: "jsonb" })
  metadata!: OfferMetadata;

  @Column({ type: "varchar", length: 16, default: "Draft" })
  status!: OfferStatus;
}
