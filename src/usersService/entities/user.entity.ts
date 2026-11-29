import { Column, Entity } from "typeorm";

import { BaseEntity } from "@/shared/entities/base.entity";

@Entity("users")
export class User extends BaseEntity {
  @Column({ type: "varchar", length: 128, unique: true, name: "privy_did" })
  privyDid!: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  email!: string | null;

  @Column({ type: "varchar", length: 120, nullable: true })
  name!: string | null;

  @Column({ type: "varchar", length: 44, unique: true, name: "wallet_address" })
  walletAddress!: string;

  @Column({ type: "boolean", default: false, name: "is_verified" })
  isVerified!: boolean;

  @Column({ type: "varchar", length: 128, nullable: true })
  attestation!: string | null;

  @Column({
    type: "varchar",
    length: 44,
    nullable: true,
    name: "user_main_acc",
  })
  userMainAcc!: string | null;
}
