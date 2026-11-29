import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { User } from "@/src/usersService/entities/user.entity";
import type {
  ForUsersRepo,
  UpsertUserData,
} from "@/src/usersService/ports/drivens/ForUsersRepo";

@Injectable()
export class UsersRepoService implements ForUsersRepo {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}

  findByPrivyDid(privyDid: string): Promise<User | null> {
    return this.repo.findOne({ where: { privyDid } });
  }

  async upsertByPrivyDid(data: UpsertUserData): Promise<User> {
    const existing = await this.findByPrivyDid(data.privyDid);

    if (existing) {
      existing.walletAddress = data.walletAddress;
      if (data.email !== undefined) {
        existing.email = data.email;
      }
      if (data.name !== undefined) {
        existing.name = data.name;
      }
      return this.repo.save(existing);
    }

    const created = this.repo.create({
      privyDid: data.privyDid,
      walletAddress: data.walletAddress,
      email: data.email ?? null,
      name: data.name ?? null,
      isVerified: false,
      attestation: null,
      userMainAcc: null,
    });

    return this.repo.save(created);
  }
}
