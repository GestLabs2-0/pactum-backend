import { ForbiddenException, NotFoundException } from "@nestjs/common";

import type {
  AgreementDetail,
  ForAgreementsRepo,
} from "@/src/agreementsService/ports/drivens/ForAgreementsRepo";
import type { ForManagingAgreements } from "@/src/agreementsService/ports/drivers/ForManagingAgreements";

export class AgreementsCore implements ForManagingAgreements {
  constructor(private readonly repo: ForAgreementsRepo) {}

  getByPda(pda: string) {
    return this.repo.findByPda(pda);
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
