import type { Agreement } from "@/src/agreementsService/entities/agreement.entity";

export type AgreementRole = "client" | "provider";

export interface AgreementSummary {
  id: string;
  kind: "fixed" | "date_range";
  pda: string;
  vaultPda: string;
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

export interface ForAgreementsRepo {
  findByPda(pda: string): Promise<Agreement | null>;
  findByUserRole(
    privyDid: string,
    role: AgreementRole,
    limit: number,
    offset: number,
  ): Promise<ListAgreementsOutcome>;
}
