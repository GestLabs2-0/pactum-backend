import type {
  Agreement,
  DeliverableNote,
} from "@/src/agreementsService/entities/agreement.entity";
import type { DateRangeAgreement } from "@/src/agreementsService/entities/dateRangeAgreement.entity";

export type AgreementDetail =
  | ({ kind: "fixed" } & Agreement)
  | ({ kind: "date_range" } & DateRangeAgreement);

export interface AgreementDetailLookup {
  userExists: boolean;
  isParticipant: boolean;
  agreement: AgreementDetail | null;
}

export type AgreementRole = "client" | "provider";

export interface AgreementSummary {
  id: string;
  kind: "fixed" | "date_range";
  pda: string;
  vaultPda: string | null;
  totalAmount: string;
  status: string;
  offerTitle: string;
  counterpartyWallet: string;
  createdAt: Date;
}

export interface ListAgreementsOutcome {
  userExists: boolean;
  items: AgreementSummary[];
  total: number;
}

export interface SaveDeliverableOutcome {
  status: "ok" | "user_not_found" | "agreement_not_found" | "forbidden";
  agreement?: Agreement;
}

export interface ForAgreementsRepo {
  findByPda(pda: string): Promise<Agreement | null>;
  findByUserRole(
    privyDid: string,
    role: AgreementRole,
    limit: number,
    offset: number,
  ): Promise<ListAgreementsOutcome>;
  findDetailByPdaForUser(
    pda: string,
    privyDid: string,
  ): Promise<AgreementDetailLookup>;
  saveDeliverable(
    pda: string,
    privyDid: string,
    deliverableHash: string,
    deliverableNote: DeliverableNote,
  ): Promise<SaveDeliverableOutcome>;
}
