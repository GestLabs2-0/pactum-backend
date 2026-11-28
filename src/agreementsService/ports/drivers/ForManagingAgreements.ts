import type { Agreement } from "@/src/agreementsService/entities/agreement.entity";

export interface ForManagingAgreements {
  getByPda(pda: string): Promise<Agreement | null>;
}
