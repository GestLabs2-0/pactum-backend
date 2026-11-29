import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { BaseEntity } from "@/shared/entities/base.entity";
import { Agreement } from "@/src/agreementsService/entities/agreement.entity";
import { MarketplaceClient } from "@/src/marketplacesService/entities/marketplaceClient.entity";

@Entity("client_reviews")
export class ClientReview extends BaseEntity {
  @Column({ type: "uuid", name: "marketplace_client_id" })
  marketplaceClientId!: string;

  @ManyToOne(() => MarketplaceClient)
  @JoinColumn({ name: "marketplace_client_id" })
  marketplaceClient!: MarketplaceClient;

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
