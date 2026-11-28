import type { Agreement } from "@/src/agreementsService/entities/agreement.entity";
import type { AgreementDetail } from "@/src/agreementsService/ports/drivens/ForAgreementsRepo";

export interface ForManagingAgreements {
  getByPda(pda: string): Promise<Agreement | null>;
  getDetailByPda(pda: string, privyDid: string): Promise<AgreementDetail>;
}
