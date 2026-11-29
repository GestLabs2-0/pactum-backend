import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { MarketplaceClient } from "@/src/marketplacesService/entities/marketplaceClient.entity";
import { MarketplaceProvider } from "@/src/marketplacesService/entities/marketplaceProvider.entity";
import { User } from "@/src/usersService/entities/user.entity";
import type {
  ForUsersRepo,
  UpsertUserData,
  UserProfileWithRoles,
} from "@/src/usersService/ports/drivens/ForUsersRepo";

@Injectable()
export class UsersRepoService implements ForUsersRepo {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
    @InjectRepository(MarketplaceClient)
    private readonly clientRepo: Repository<MarketplaceClient>,
    @InjectRepository(MarketplaceProvider)
    private readonly providerRepo: Repository<MarketplaceProvider>,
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

  async findProfileWithRolesByPrivyDid(
    privyDid: string,
  ): Promise<UserProfileWithRoles | null> {
    const user = await this.findByPrivyDid(privyDid);
    if (!user) {
      return null;
    }

    const [clientProfiles, providerProfiles] = await Promise.all([
      this.clientRepo.find({ where: { userId: user.id } }),
      this.providerRepo.find({ where: { userId: user.id } }),
    ]);

    return {
      user,
      clientProfiles,
      providerProfiles,
    };
  }

  async issueAttestation(
    privyDid: string,
    attestation: string,
  ): Promise<User | null> {
    const user = await this.findByPrivyDid(privyDid);
    if (!user) {
      return null;
    }

    user.isVerified = true;
    user.attestation = attestation;
    return this.repo.save(user);
  }
}
