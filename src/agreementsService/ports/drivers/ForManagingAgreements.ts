import type { Agreement } from "@/src/agreementsService/entities/agreement.entity";
import type {
  AgreementDetail,
  AgreementRole,
  AgreementSummary,
} from "@/src/agreementsService/ports/drivens/ForAgreementsRepo";

export interface ForManagingAgreements {
  getByPda(pda: string): Promise<Agreement | null>;
  listByUserRole(
    privyDid: string,
    role: AgreementRole,
    limit: number,
    offset: number,
  ): Promise<[AgreementSummary[], number]>;
  getDetailByPda(pda: string, privyDid: string): Promise<AgreementDetail>;
}
