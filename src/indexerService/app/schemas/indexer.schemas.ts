import { createZodDto } from "nestjs-zod";
import { z } from "zod";

import type { AgreementStatus } from "@/src/agreementsService/entities/agreement.entity";
import type { DateRangeAgreementStatus } from "@/src/agreementsService/entities/dateRangeAgreement.entity";
import type {
  DisputeResolutionMode,
  DisputeStatus,
} from "@/src/disputesService/entities/dispute.entity";
import type {
  DisputeMode,
  IntegratorPolicy,
} from "@/src/marketplacesService/entities/marketplace.entity";
import type { OfferPricingType } from "@/src/offersService/entities/offer.entity";

export const IndexedEventSchema = z.object({
  signature: z.string().min(1).max(88),
  eventIndex: z.number().int().nonnegative(),
  programId: z.string().min(32).max(44),
  eventName: z.string().min(1).max(64),
  slot: z.string().min(1),
  payload: z.record(z.string(), z.unknown()),
});

export class IndexedEventDto extends createZodDto(IndexedEventSchema) {}
export type IndexedEventInput = z.infer<typeof IndexedEventSchema>;

export type SyncedUserMainAccInput = {
  kind: "UserMainAcc";
  pda: string;
  authority: string;
  attestation: string | null;
};

export type SyncedMarketplaceInput = {
  kind: "Marketplace";
  pda: string;
  marketId: string;
  name: string;
  committee: string;
  disputeMode: DisputeMode;
  integratorPolicy: IntegratorPolicy;
  clientRequiresKyc: boolean;
  minJuryFee: string;
  isActive: boolean;
};

export type SyncedClientInput = {
  kind: "Client";
  pda: string;
  marketplacePda: string;
  authority: string;
  isBanned: boolean;
  completedAgreements: number;
  cancelledAgreements: number;
  disputesWon: number;
  disputesLost: number;
  totalReviews: number;
  totalScore: number;
};

export type SyncedProviderInput = {
  kind: "Provider";
  pda: string;
  marketplacePda: string;
  authority: string;
  isBanned: boolean;
  offerCount: number;
  completedAgreements: number;
  cancelledAgreements: number;
  disputesWon: number;
  disputesLost: number;
  totalReviews: number;
  totalScore: number;
};

export type SyncedIntegratorInput = {
  kind: "IntegratorProfile";
  pda: string;
  marketplacePda: string;
  authority: string;
  defaultFeeBps: number;
  isActive: boolean;
  isBanned: boolean;
};

export type SyncedJudgeInput = {
  kind: "Judge";
  pda: string;
  marketplacePda: string;
  authority: string;
  stakedAmount: string;
  isActive: boolean;
};

export type SyncedOfferInput = {
  kind: "Offer";
  pda: string;
  offerId: number;
  pricingType: OfferPricingType;
  basePrice: string;
  providerBond: string;
  requiredClientBond: string;
  approvalWindowSecs: string;
  juryFee: string;
  isActive: boolean;
};

export type SyncedAgreementInput = {
  kind: "Agreement";
  pda: string;
  offerPda: string;
  clientAuthority: string;
  providerAuthority: string;
  nonce: string;
  totalAmount: string;
  providerBond: string;
  clientBond: string;
  releasedAmount: string;
  status: AgreementStatus;
  deliverableHash: string | null;
  clientReviewed: boolean;
  providerReviewed: boolean;
};

export type SyncedDateRangeAgreementInput = {
  kind: "DateRangeAgreement";
  pda: string;
  marketplacePda: string;
  offerPda: string;
  clientAuthority: string;
  providerAuthority: string;
  checkIn: string;
  checkOut: string;
  totalAmount: string;
  providerBond: string;
  clientBond: string;
  cancellationPolicy: Record<string, unknown> | null;
  providerCancellationPenaltyPct: number;
  status: DateRangeAgreementStatus;
  clientReviewed: boolean;
  providerReviewed: boolean;
};

export type SyncedDisputeInput = {
  kind: "Dispute";
  pda: string;
  agreementPda: string;
  isReservation: boolean;
  mode: DisputeResolutionMode;
  status: DisputeStatus;
  initiatorWallet: string;
};

export type SyncedAccountInput =
  | SyncedUserMainAccInput
  | SyncedMarketplaceInput
  | SyncedClientInput
  | SyncedProviderInput
  | SyncedIntegratorInput
  | SyncedJudgeInput
  | SyncedOfferInput
  | SyncedAgreementInput
  | SyncedDateRangeAgreementInput
  | SyncedDisputeInput;
