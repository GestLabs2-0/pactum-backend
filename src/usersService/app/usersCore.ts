import { randomUUID } from "node:crypto";
import {
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";

import type { ForSasAttestation } from "@/src/usersService/ports/drivens/ForSasAttestation";
import type { ForUsersRepo } from "@/src/usersService/ports/drivens/ForUsersRepo";
import type {
  AttestationResult,
  ForManagingUsers,
  IssueSasAttestationCommand,
  SasAttestationResult,
  SyncUserCommand,
} from "@/src/usersService/ports/drivers/ForManagingUsers";

export class UsersCore implements ForManagingUsers {
  constructor(
    private readonly repo: ForUsersRepo,
    private readonly sasAttestation?: ForSasAttestation,
  ) {}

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

  async issueSasAttestation(
    privyDid: string,
    command?: IssueSasAttestationCommand,
  ): Promise<SasAttestationResult> {
    if (!this.sasAttestation) {
      throw new InternalServerErrorException(
        "SAS attestation issuer is not configured",
      );
    }

    const user = await this.repo.findByPrivyDid(privyDid);
    if (!user) {
      throw new NotFoundException("User not found");
    }
    if (!user.walletAddress) {
      throw new BadRequestException("User wallet address is required");
    }

    const issued = await this.sasAttestation.issueSasAttestation({
      walletAddress: user.walletAddress,
      documentId: command?.documentId,
      kycLevel: command?.kycLevel,
      verified: true,
      expiry:
        command?.expiry !== undefined ? BigInt(command.expiry) : undefined,
    });

    const updated = await this.repo.issueAttestation(
      privyDid,
      issued.attestationPda,
    );

    return {
      isVerified: updated?.isVerified ?? true,
      attestation: updated?.attestation ?? issued.attestationPda,
      ...issued,
    };
  }
}
