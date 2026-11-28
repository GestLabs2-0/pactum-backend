import type { Agreement } from "@/src/agreementsService/entities/agreement.entity";

export interface ForAgreementsRepo {
  findByPda(pda: string): Promise<Agreement | null>;
}
