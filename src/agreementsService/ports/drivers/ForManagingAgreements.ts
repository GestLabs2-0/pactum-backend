import type { SubmitDeliverableInput } from "@/src/agreementsService/app/schemas/agreement.schemas";
import type {
  Agreement,
  DeliverableNote,
} from "@/src/agreementsService/entities/agreement.entity";
import type {
  AgreementDetail,
  AgreementRole,
  AgreementSummary,
} from "@/src/agreementsService/ports/drivens/ForAgreementsRepo";

export interface DeliverableResult {
  deliverableHash: string;
  deliverableNote: DeliverableNote;
}

export interface ForManagingAgreements {
  getByPda(pda: string): Promise<Agreement | null>;
  listByUserRole(
    privyDid: string,
    role: AgreementRole,
    limit: number,
    offset: number,
  ): Promise<[AgreementSummary[], number]>;
  getDetailByPda(pda: string, privyDid: string): Promise<AgreementDetail>;
  submitDeliverable(
    pda: string,
    privyDid: string,
    input: SubmitDeliverableInput,
  ): Promise<DeliverableResult>;
}
