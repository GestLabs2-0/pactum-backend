import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { BaseEntity } from "@/shared/entities/base.entity";
import { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import { User } from "@/src/usersService/entities/user.entity";

@Entity("marketplace_arbiters")
export class MarketplaceArbiter extends BaseEntity {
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

  @Column({ type: "bigint", default: "0", name: "arbiter_fee" })
  arbiterFee!: string;

  @Column({ type: "bigint", default: "0", name: "sla_secs" })
  slaSecs!: string;

  @Column({ type: "bigint", default: "0", name: "staked_amount" })
  stakedAmount!: string;

  @Column({ type: "boolean", default: true, name: "is_active" })
  isActive!: boolean;
}
