import {
  DisputeMode as CoreDisputeMode,
  IntegratorPolicy as CoreIntegratorPolicy,
  PricingType as CorePricingType,
  decodeClient,
  decodeIntegratorProfile,
  decodeJudge,
  decodeMarketplace,
  decodeOffer,
  decodeProvider,
  decodeUserMainAcc,
  identifyPactumCoreAccount,
  PACTUM_CORE_PROGRAM_ADDRESS,
  PactumCoreAccount,
} from "@GestLabs2-0/pactum-core";
import {
  DisputeParty,
  decodeDispute,
  identifyPactumDisputesAccount,
  PACTUM_DISPUTES_PROGRAM_ADDRESS,
  PactumDisputesAccount,
  PactumDisputesStateDisputeDisputeMode as ProgramDisputeMode,
  DisputeStatus as ProgramDisputeStatus,
} from "@GestLabs2-0/pactum-disputes";
import {
  decodeAgreement,
  decodeDateRangeAgreement,
  AgreementStatus as EscrowAgreementStatus,
  DateRangeStatus as EscrowDateRangeStatus,
  identifyPactumEscrowAccount,
  PACTUM_ESCROW_PROGRAM_ADDRESS,
  PactumEscrowAccount,
} from "@GestLabs2-0/pactum-escrow";
import {
  type Address,
  address,
  type EncodedAccount,
  isSome,
  type Option,
  type ReadonlyUint8Array,
} from "@solana/kit";

import type { AgreementStatus } from "@/src/agreementsService/entities/agreement.entity";
import type { DateRangeAgreementStatus } from "@/src/agreementsService/entities/dateRangeAgreement.entity";
import type {
  DisputeResolutionMode,
  DisputeStatus,
} from "@/src/disputesService/entities/dispute.entity";
import type { SyncedAccountInput } from "@/src/indexerService/app/schemas/indexer.schemas";
import type {
  DisputeMode,
  IntegratorPolicy,
} from "@/src/marketplacesService/entities/marketplace.entity";
import type { OfferPricingType } from "@/src/offersService/entities/offer.entity";

const CORE_DISPUTE_MODE_MAP: Record<CoreDisputeMode, DisputeMode> = {
  [CoreDisputeMode.IntegratorOnly]: "IntegratorOnly",
  [CoreDisputeMode.DecentralizedJury]: "DecentralizedJury",
  [CoreDisputeMode.Hybrid]: "Hybrid",
};

const CORE_INTEGRATOR_POLICY_MAP: Record<
  CoreIntegratorPolicy,
  IntegratorPolicy
> = {
  [CoreIntegratorPolicy.Permissionless]: "Permissionless",
  [CoreIntegratorPolicy.CommitteeApproval]: "CommitteeApproval",
  [CoreIntegratorPolicy.KybAndCommittee]: "KybAndCommittee",
};

const CORE_PRICING_TYPE_MAP: Record<CorePricingType, OfferPricingType> = {
  [CorePricingType.Fixed]: "Fixed",
  [CorePricingType.Custom]: "Custom",
  [CorePricingType.DateRange]: "DateRange",
};

const ESCROW_AGREEMENT_STATUS_MAP: Record<
  EscrowAgreementStatus,
  AgreementStatus
> = {
  [EscrowAgreementStatus.Pending]: "Pending",
  [EscrowAgreementStatus.Proposed]: "Proposed",
  [EscrowAgreementStatus.Funded]: "Funded",
  [EscrowAgreementStatus.Submitted]: "Submitted",
  [EscrowAgreementStatus.Completed]: "Completed",
  [EscrowAgreementStatus.Disputed]: "Disputed",
  [EscrowAgreementStatus.Cancelled]: "Cancelled",
};

const ESCROW_DATE_RANGE_STATUS_MAP: Record<
  EscrowDateRangeStatus,
  DateRangeAgreementStatus
> = {
  [EscrowDateRangeStatus.Pending]: "Pending",
  [EscrowDateRangeStatus.Accepted]: "Accepted",
  [EscrowDateRangeStatus.Active]: "Active",
  [EscrowDateRangeStatus.Completed]: "Completed",
  [EscrowDateRangeStatus.Released]: "Released",
  [EscrowDateRangeStatus.Disputed]: "Disputed",
  [EscrowDateRangeStatus.Cancelled]: "Cancelled",
};

const DISPUTE_MODE_MAP: Record<ProgramDisputeMode, DisputeResolutionMode> = {
  [ProgramDisputeMode.Integrator]: "Integrator",
  [ProgramDisputeMode.DecentralizedJury]: "DecentralizedJury",
};

const DISPUTE_STATUS_MAP: Record<ProgramDisputeStatus, DisputeStatus> = {
  [ProgramDisputeStatus.OpenP2P]: "OpenP2P",
  [ProgramDisputeStatus.PendingIntegrator]: "PendingIntegrator",
  [ProgramDisputeStatus.VrfPending]: "VrfPending",
  [ProgramDisputeStatus.Voting]: "Voting",
  [ProgramDisputeStatus.Resolved]: "Resolved",
};

function unwrapOption<T>(opt: Option<T>): T | null {
  return isSome(opt) ? opt.value : null;
}

function bytesToHexOrNull(bytes: ReadonlyUint8Array): string | null {
  if (bytes.every((byte) => byte === 0)) {
    return null;
  }
  return Buffer.from(bytes).toString("hex");
}

function toJsonSafeRecord(value: unknown): Record<string, unknown> | null {
  if (value === null || value === undefined || typeof value !== "object") {
    return null;
  }
  return JSON.parse(
    JSON.stringify(value, (_key, v) => (typeof v === "bigint" ? String(v) : v)),
  ) as Record<string, unknown>;
}

function buildEncodedAccount(
  pubkey: string,
  programId: string,
  data: Uint8Array,
): EncodedAccount {
  return {
    address: address(pubkey),
    data,
    executable: false,
    lamports: 0n as EncodedAccount["lamports"],
    programAddress: address(programId),
    space: BigInt(data.length),
  };
}

function decodeCoreAccount(
  encoded: EncodedAccount,
  pubkey: string,
): SyncedAccountInput | null {
  const accountType = identifyPactumCoreAccount(encoded.data);

  switch (accountType) {
    case PactumCoreAccount.UserMainAcc: {
      const { data } = decodeUserMainAcc(encoded);
      const attestation = unwrapOption(data.sasAttestation);
      return {
        kind: "UserMainAcc",
        pda: pubkey,
        authority: String(data.authority),
        attestation: attestation ? String(attestation) : null,
      };
    }
    case PactumCoreAccount.Marketplace: {
      const { data } = decodeMarketplace(encoded);
      return {
        kind: "Marketplace",
        pda: pubkey,
        marketId: String(data.marketId),
        name: data.name,
        committee: String(data.committee),
        disputeMode: CORE_DISPUTE_MODE_MAP[data.disputeMode],
        integratorPolicy: CORE_INTEGRATOR_POLICY_MAP[data.integratorPolicy],
        clientRequiresKyc: data.clientRequiresKyc,
        minJuryFee: String(data.minJuryFee),
        isActive: data.isActive,
      };
    }
    case PactumCoreAccount.Client: {
      const { data } = decodeClient(encoded);
      return {
        kind: "Client",
        pda: pubkey,
        marketplacePda: String(data.marketplace),
        authority: String(data.authority),
        isBanned: data.isBanned,
        completedAgreements: data.completedAgreements,
        cancelledAgreements: data.cancelledAgreements,
        disputesWon: data.disputesWon,
        disputesLost: data.disputesLost,
        totalReviews: data.totalReviews,
        totalScore: Number(data.totalScore),
      };
    }
    case PactumCoreAccount.Provider: {
      const { data } = decodeProvider(encoded);
      return {
        kind: "Provider",
        pda: pubkey,
        marketplacePda: String(data.marketplace),
        authority: String(data.authority),
        isBanned: data.isBanned,
        offerCount: data.offerCount,
        completedAgreements: data.completedAgreements,
        cancelledAgreements: data.cancelledAgreements,
        disputesWon: data.disputesWon,
        disputesLost: data.disputesLost,
        totalReviews: data.totalReviews,
        totalScore: Number(data.totalScore),
      };
    }
    case PactumCoreAccount.IntegratorProfile: {
      const { data } = decodeIntegratorProfile(encoded);
      return {
        kind: "IntegratorProfile",
        pda: pubkey,
        marketplacePda: String(data.marketplace),
        authority: String(data.authority),
        defaultFeeBps: data.defaultFeeBps,
        isActive: data.isActive,
        isBanned: data.isBanned,
      };
    }
    case PactumCoreAccount.Judge: {
      const { data } = decodeJudge(encoded);
      return {
        kind: "Judge",
        pda: pubkey,
        marketplacePda: String(data.marketplace),
        authority: String(data.authority),
        stakedAmount: String(data.stakedAmount),
        isActive: data.isActiveInPool && !data.isBanned,
      };
    }
    case PactumCoreAccount.Offer: {
      const { data } = decodeOffer(encoded);
      const basePrice = unwrapOption(data.basePrice);
      return {
        kind: "Offer",
        pda: pubkey,
        offerId: data.offerId,
        pricingType: CORE_PRICING_TYPE_MAP[data.pricingType],
        basePrice: basePrice !== null ? String(basePrice) : "0",
        providerBond: String(data.bond),
        requiredClientBond: String(data.bond),
        approvalWindowSecs: String(data.approvalWindowSecs),
        juryFee: String(data.juryFee),
        isActive: data.isActive,
      };
    }
    default:
      return null;
  }
}

function decodeEscrowAccount(
  encoded: EncodedAccount,
  pubkey: string,
): SyncedAccountInput | null {
  const accountType = identifyPactumEscrowAccount(encoded.data);

  switch (accountType) {
    case PactumEscrowAccount.Agreement: {
      const { data } = decodeAgreement(encoded);
      return {
        kind: "Agreement",
        pda: pubkey,
        offerPda: String(data.offer),
        clientAuthority: String(data.client),
        providerAuthority: String(data.provider),
        nonce: String(data.nonce),
        totalAmount: String(data.totalAmount),
        providerBond: String(data.providerBond),
        clientBond: String(data.clientBond),
        releasedAmount: String(data.releasedAmount),
        status: ESCROW_AGREEMENT_STATUS_MAP[data.status],
        deliverableHash: bytesToHexOrNull(data.deliverableHash),
        clientReviewed: data.clientReviewed,
        providerReviewed: data.providerReviewed,
      };
    }
    case PactumEscrowAccount.DateRangeAgreement: {
      const { data } = decodeDateRangeAgreement(encoded);
      return {
        kind: "DateRangeAgreement",
        pda: pubkey,
        marketplacePda: String(data.marketplace),
        offerPda: String(data.offer),
        clientAuthority: String(data.client),
        providerAuthority: String(data.provider),
        checkIn: String(data.checkIn),
        checkOut: String(data.checkOut),
        totalAmount: String(data.totalAmount),
        providerBond: String(data.providerBond),
        clientBond: String(data.clientBond),
        cancellationPolicy: toJsonSafeRecord(data.cancellationPolicy),
        providerCancellationPenaltyPct: data.providerCancellationPenaltyPct,
        status: ESCROW_DATE_RANGE_STATUS_MAP[data.status],
        clientReviewed: data.clientReviewed,
        providerReviewed: data.providerReviewed,
      };
    }
    default:
      return null;
  }
}

function decodeDisputesAccount(
  encoded: EncodedAccount,
  pubkey: string,
): SyncedAccountInput | null {
  const accountType = identifyPactumDisputesAccount(encoded.data);
  if (accountType !== PactumDisputesAccount.Dispute) {
    return null;
  }

  const { data } = decodeDispute(encoded);
  const initiator: Address =
    data.openedBy === DisputeParty.Client ? data.client : data.provider;

  return {
    kind: "Dispute",
    pda: pubkey,
    agreementPda: String(data.agreement),
    isReservation: data.isReservation,
    mode: DISPUTE_MODE_MAP[data.mode],
    status: DISPUTE_STATUS_MAP[data.status],
    initiatorWallet: String(initiator),
  };
}

export interface ProgramIdsConfig {
  coreProgramId?: string;
  escrowProgramId?: string;
  disputesProgramId?: string;
}

/**
 * Decodes a base64-encoded Solana program account notification into a
 * normalized domain sync payload using the Codama generated decoders.
 */
export function decodeProgramAccountBase64(
  programId: string,
  pubkey: string,
  base64Data: string,
  programs: ProgramIdsConfig = {},
): SyncedAccountInput | null {
  const bytes = Uint8Array.from(Buffer.from(base64Data, "base64"));
  if (bytes.length < 8) {
    return null;
  }

  const coreProgramId = programs.coreProgramId ?? PACTUM_CORE_PROGRAM_ADDRESS;
  const escrowProgramId =
    programs.escrowProgramId ?? PACTUM_ESCROW_PROGRAM_ADDRESS;
  const disputesProgramId =
    programs.disputesProgramId ?? PACTUM_DISPUTES_PROGRAM_ADDRESS;

  const encoded = buildEncodedAccount(pubkey, programId, bytes);

  if (programId === coreProgramId) {
    return decodeCoreAccount(encoded, pubkey);
  }
  if (programId === escrowProgramId) {
    return decodeEscrowAccount(encoded, pubkey);
  }
  if (programId === disputesProgramId) {
    return decodeDisputesAccount(encoded, pubkey);
  }

  return null;
}
