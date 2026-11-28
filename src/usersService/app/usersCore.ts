import { randomUUID } from "node:crypto";
import { NotFoundException } from "@nestjs/common";

import type { ForUsersRepo } from "@/src/usersService/ports/drivens/ForUsersRepo";
import type {
  AttestationResult,
  ForManagingUsers,
} from "@/src/usersService/ports/drivers/ForManagingUsers";

export class UsersCore implements ForManagingUsers {
  constructor(private readonly repo: ForUsersRepo) {}

  getByPrivyDid(privyDid: string) {
    return this.repo.findByPrivyDid(privyDid);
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
