import { Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { BaseEntity } from "@/shared/entities/base.entity";
import { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import { User } from "@/src/usersService/entities/user.entity";

@Entity("marketplace_providers")
@Index(["marketplaceId", "authority"], { unique: true })
export class MarketplaceProvider extends BaseEntity {
  @Column({ type: "uuid", nullable: true, name: "user_id" })
  userId!: string | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "user_id" })
  user!: User | null;

  @Column({ type: "uuid", name: "marketplace_id" })
  marketplaceId!: string;

  @ManyToOne(() => Marketplace)
  @JoinColumn({ name: "marketplace_id" })
  marketplace!: Marketplace;

  @Column({ type: "varchar", length: 44, unique: true })
  pda!: string;

  @Column({ type: "varchar", length: 44 })
  authority!: string;

  @Column({ type: "integer", default: 0, name: "offer_count" })
  offerCount!: number;

  @Column({ type: "integer", default: 0, name: "completed_agreements" })
  completedAgreements!: number;

  @Column({ type: "integer", default: 0, name: "cancelled_agreements" })
  cancelledAgreements!: number;

  @Column({ type: "integer", default: 0, name: "disputes_won" })
  disputesWon!: number;

  @Column({ type: "integer", default: 0, name: "disputes_lost" })
  disputesLost!: number;

  @Column({ type: "integer", default: 0, name: "total_reviews" })
  totalReviews!: number;

  @Column({ type: "integer", default: 0, name: "total_score" })
  totalScore!: number;

  @Column({ type: "boolean", default: false, name: "is_banned" })
  isBanned!: boolean;
}
