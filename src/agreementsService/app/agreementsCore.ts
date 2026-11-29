import { ForbiddenException, NotFoundException } from "@nestjs/common";

import type {
  AgreementDetail,
  AgreementRole,
  AgreementSummary,
  ForAgreementsRepo,
} from "@/src/agreementsService/ports/drivens/ForAgreementsRepo";
import type { ForManagingAgreements } from "@/src/agreementsService/ports/drivers/ForManagingAgreements";

export class AgreementsCore implements ForManagingAgreements {
  constructor(private readonly repo: ForAgreementsRepo) {}

  getByPda(pda: string) {
    return this.repo.findByPda(pda);
  }

  async listByUserRole(
    privyDid: string,
    role: AgreementRole,
    limit: number,
    offset: number,
  ): Promise<[AgreementSummary[], number]> {
    const result = await this.repo.findByUserRole(
      privyDid,
      role,
      limit,
      offset,
    );
    if (!result.userExists) {
      throw new NotFoundException("User not found");
    }
    return [result.items, result.total];
  }

  async getDetailByPda(
    pda: string,
    privyDid: string,
  ): Promise<AgreementDetail> {
    const result = await this.repo.findDetailByPdaForUser(pda, privyDid);
    if (!result.userExists) {
      throw new NotFoundException("User not found");
    }
    if (!result.agreement) {
      throw new NotFoundException("Agreement not found");
    }
    if (!result.isParticipant) {
      throw new ForbiddenException("Access denied to this agreement");
    }
    return result.agreement;
  }
}
