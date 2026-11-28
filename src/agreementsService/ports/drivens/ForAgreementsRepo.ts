import type { Agreement } from "@/src/agreementsService/entities/agreement.entity";
import type { DateRangeAgreement } from "@/src/agreementsService/entities/dateRangeAgreement.entity";

export type AgreementDetail =
  | ({ kind: "fixed" } & Agreement)
  | ({ kind: "date_range" } & DateRangeAgreement);

export interface AgreementDetailLookup {
  userExists: boolean;
  isParticipant: boolean;
  agreement: AgreementDetail | null;
}

export interface ForAgreementsRepo {
  findByPda(pda: string): Promise<Agreement | null>;
  findDetailByPdaForUser(
    pda: string,
    privyDid: string,
  ): Promise<AgreementDetailLookup>;
}
