import { randomUUID } from "node:crypto";
import { BadRequestException, NotFoundException } from "@nestjs/common";

import type { ForUsersRepo } from "@/src/usersService/ports/drivens/ForUsersRepo";
import type {
  AttestationResult,
  ForManagingUsers,
  SyncUserCommand,
} from "@/src/usersService/ports/drivers/ForManagingUsers";

export class UsersCore implements ForManagingUsers {
  constructor(private readonly repo: ForUsersRepo) {}

  getByPrivyDid(privyDid: string) {
    return this.repo.findByPrivyDid(privyDid);
  }

  async syncUser(command: SyncUserCommand) {
    if (!command.walletAddress) {
      throw new BadRequestException("Wallet address is required");
    }

    return this.repo.upsertByPrivyDid({
      privyDid: command.privyDid,
      walletAddress: command.walletAddress,
      email: command.email,
      name: command.name,
    });
  }

  async getMe(privyDid: string) {
    const profile = await this.repo.findProfileWithRolesByPrivyDid(privyDid);
    if (!profile) {
      throw new NotFoundException("User not found");
    }
    return profile;
  }

  async issueMockAttestation(privyDid: string): Promise<AttestationResult> {
    const attestation = `mock-attestation-${randomUUID()}`;
    const updated = await this.repo.issueAttestation(privyDid, attestation);
    if (!updated) {
      throw new NotFoundException("User not found");
    }

    return {
      isVerified: updated.isVerified,
      attestation: updated.attestation ?? attestation,
    };
  }
}
