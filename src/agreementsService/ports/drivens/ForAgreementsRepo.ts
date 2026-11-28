import type {
  Agreement,
  DeliverableNote,
} from "@/src/agreementsService/entities/agreement.entity";

export interface SaveDeliverableOutcome {
  status: "ok" | "user_not_found" | "agreement_not_found" | "forbidden";
  agreement?: Agreement;
}

export interface ForAgreementsRepo {
  findByPda(pda: string): Promise<Agreement | null>;
  saveDeliverable(
    pda: string,
    privyDid: string,
    deliverableHash: string,
    deliverableNote: DeliverableNote,
  ): Promise<SaveDeliverableOutcome>;
}
