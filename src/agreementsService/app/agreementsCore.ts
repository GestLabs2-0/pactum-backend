import { createHash } from "node:crypto";
import { ForbiddenException, NotFoundException } from "@nestjs/common";

import type { SubmitDeliverableInput } from "@/src/agreementsService/app/schemas/agreement.schemas";
import type { DeliverableNote } from "@/src/agreementsService/entities/agreement.entity";
import type {
  AgreementDetail,
  AgreementRole,
  AgreementSummary,
  ForAgreementsRepo,
} from "@/src/agreementsService/ports/drivens/ForAgreementsRepo";
import type {
  DeliverableResult,
  ForManagingAgreements,
} from "@/src/agreementsService/ports/drivers/ForManagingAgreements";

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

  async submitDeliverable(
    pda: string,
    privyDid: string,
    input: SubmitDeliverableInput,
  ): Promise<DeliverableResult> {
    const deliverableNote: DeliverableNote = {
      summary: input.summary,
      ...(input.url ? { url: input.url } : {}),
    };
    const deliverableHash = createHash("sha256")
      .update(
        JSON.stringify({
          summary: input.summary,
          url: input.url ?? null,
        }),
      )
      .digest("hex");

    const outcome = await this.repo.saveDeliverable(
      pda,
      privyDid,
      deliverableHash,
      deliverableNote,
    );

    if (outcome.status === "user_not_found") {
      throw new NotFoundException("User not found");
    }
    if (outcome.status === "agreement_not_found") {
      throw new NotFoundException("Agreement not found");
    }
    if (outcome.status === "forbidden") {
      throw new ForbiddenException("Only the provider can submit deliverables");
    }

    return {
      deliverableHash,
      deliverableNote,
    };
  }
}
