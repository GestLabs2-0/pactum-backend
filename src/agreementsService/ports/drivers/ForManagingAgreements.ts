import type { SubmitDeliverableInput } from "@/src/agreementsService/app/schemas/agreement.schemas";
import type {
  Agreement,
  DeliverableNote,
} from "@/src/agreementsService/entities/agreement.entity";

export interface DeliverableResult {
  deliverableHash: string;
  deliverableNote: DeliverableNote;
}

export interface ForManagingAgreements {
  getByPda(pda: string): Promise<Agreement | null>;
  submitDeliverable(
    pda: string,
    privyDid: string,
    input: SubmitDeliverableInput,
  ): Promise<DeliverableResult>;
}
