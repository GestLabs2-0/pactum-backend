import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { BaseEntity } from "@/shared/entities/base.entity";
import { Agreement } from "@/src/agreementsService/entities/agreement.entity";
import { MarketplaceProvider } from "@/src/marketplacesService/entities/marketplaceProvider.entity";

@Entity("provider_reviews")
export class ProviderReview extends BaseEntity {
  @Column({ type: "uuid", name: "marketplace_provider_id" })
  marketplaceProviderId!: string;

  @ManyToOne(() => MarketplaceProvider)
  @JoinColumn({ name: "marketplace_provider_id" })
  marketplaceProvider!: MarketplaceProvider;

  @Column({ type: "uuid", name: "agreement_id" })
  agreementId!: string;

  @ManyToOne(() => Agreement)
  @JoinColumn({ name: "agreement_id" })
  agreement!: Agreement;

  @Column({ type: "varchar", length: 44, name: "reviewer_wallet" })
  reviewerWallet!: string;

  @Column({ type: "integer" })
  rating!: number;

  @Column({ type: "text" })
  comment!: string;
}
