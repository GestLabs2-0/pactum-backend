import {
  DisputeMode as CoreDisputeMode,
  IntegratorPolicy as CoreIntegratorPolicy,
  getClientEncoder,
  getMarketplaceEncoder,
  getOfferEncoder,
  getUserMainAccEncoder,
  IdentityPolicy,
  PACTUM_CORE_PROGRAM_ADDRESS,
  PricingType,
  StorageBackend,
} from "@GestLabs2-0/pactum-core";
import {
  DisputeOutcome,
  DisputeParty,
  getDisputeEncoder,
  PACTUM_DISPUTES_PROGRAM_ADDRESS,
  PactumDisputesStateDisputeDisputeMode as ProgramDisputeMode,
  DisputeStatus as ProgramDisputeStatus,
} from "@GestLabs2-0/pactum-disputes";
import {
  AgreementStatus as EscrowAgreementStatus,
  getAgreementEncoder,
  PACTUM_ESCROW_PROGRAM_ADDRESS,
} from "@GestLabs2-0/pactum-escrow";
import { address, none, some } from "@solana/kit";

import { decodeProgramAccountBase64 } from "@/src/indexerService/app/codamaSyncMapper";

describe("codamaSyncMapper - decodeProgramAccountBase64", () => {
  const pubkey = "11111111111111111111111111111112";
  const addrA = address("11111111111111111111111111111113");
  const addrB = address("11111111111111111111111111111114");
  const addrC = address("11111111111111111111111111111115");

  it("decodes UserMainAcc", () => {
    const bytes = getUserMainAccEncoder().encode({
      authority: addrA,
      sasAttestation: some(addrB),
      bump: 255,
    });
    const decoded = decodeProgramAccountBase64(
      PACTUM_CORE_PROGRAM_ADDRESS,
      pubkey,
      Buffer.from(bytes).toString("base64"),
    );

    expect(decoded).toEqual({
      kind: "UserMainAcc",
      pda: pubkey,
      authority: String(addrA),
      attestation: String(addrB),
    });
  });

  it("decodes Marketplace", () => {
    const bytes = getMarketplaceEncoder().encode({
      marketId: 42n,
      name: "Stayke",
      committee: addrA,
      disputeMode: CoreDisputeMode.Hybrid,
      storageBackend: StorageBackend.Ipfs,
      integratorPolicy: CoreIntegratorPolicy.CommitteeApproval,
      kybCredential: none(),
      clientRequiresKyc: true,
      providerIdentity: {
        policy: IdentityPolicy.InitialKyc,
        credential: none(),
      },
      judgeIdentity: {
        policy: IdentityPolicy.None,
        credential: none(),
      },
      minJudgeStake: 100n,
      maxJudgeStake: 1000n,
      minJuryFee: 50n,
      providerCancellationPenaltyPct: 10,
      poolCount: 1,
      isActive: true,
      bump: 254,
    });

    const decoded = decodeProgramAccountBase64(
      PACTUM_CORE_PROGRAM_ADDRESS,
      pubkey,
      Buffer.from(bytes).toString("base64"),
    );

    expect(decoded).toEqual({
      kind: "Marketplace",
      pda: pubkey,
      marketId: "42",
      name: "Stayke",
      committee: String(addrA),
      disputeMode: "Hybrid",
      integratorPolicy: "CommitteeApproval",
      clientRequiresKyc: true,
      minJuryFee: "50",
      isActive: true,
    });
  });

  it("decodes Client", () => {
    const bytes = getClientEncoder().encode({
      marketplace: addrA,
      authority: addrB,
      isBanned: false,
      completedAgreements: 3,
      cancelledAgreements: 1,
      disputesWon: 1,
      disputesLost: 0,
      totalReviews: 2,
      totalScore: 9n,
      bump: 253,
    });

    const decoded = decodeProgramAccountBase64(
      PACTUM_CORE_PROGRAM_ADDRESS,
      pubkey,
      Buffer.from(bytes).toString("base64"),
    );

    expect(decoded).toEqual({
      kind: "Client",
      pda: pubkey,
      marketplacePda: String(addrA),
      authority: String(addrB),
      isBanned: false,
      completedAgreements: 3,
      cancelledAgreements: 1,
      disputesWon: 1,
      disputesLost: 0,
      totalReviews: 2,
      totalScore: 9,
    });
  });

  it("decodes Offer", () => {
    const bytes = getOfferEncoder().encode({
      offerId: 7,
      basePrice: some(5_000_000n),
      pricingType: PricingType.Fixed,
      approvalWindowSecs: 86_400n,
      bond: 500_000n,
      juryFee: 100_000n,
      cancellationPolicy: none(),
      contentRef: new Uint8Array(32),
      isActive: true,
      rentPayer: addrA,
      bump: 252,
    });

    const decoded = decodeProgramAccountBase64(
      PACTUM_CORE_PROGRAM_ADDRESS,
      pubkey,
      Buffer.from(bytes).toString("base64"),
    );

    expect(decoded).toEqual({
      kind: "Offer",
      pda: pubkey,
      offerId: 7,
      pricingType: "Fixed",
      basePrice: "5000000",
      providerBond: "500000",
      requiredClientBond: "500000",
      approvalWindowSecs: "86400",
      juryFee: "100000",
      isActive: true,
    });
  });

  it("decodes Agreement", () => {
    const deliverableHash = new Uint8Array(32).fill(1);
    const bytes = getAgreementEncoder().encode({
      nonce: 11n,
      offer: addrA,
      client: addrB,
      provider: addrC,
      integrator: none(),
      integratorFeeBps: 0,
      juryFee: 100_000n,
      totalAmount: 2_000_000n,
      providerBond: 200_000n,
      clientBond: 200_000n,
      releasedAmount: 500_000n,
      milestoneAmounts: [1_000_000n, 1_000_000n],
      completedMilestones: 0,
      stepDurationSecs: 3600n,
      currentDeadlineTs: 1_700_000_000n,
      approvalWindowSecs: 86_400n,
      createdAt: 1_699_990_000n,
      submittedAt: 0n,
      completedAt: 0n,
      deliverableHash,
      contentRef: new Uint8Array(32),
      dealContractHash: none(),
      status: EscrowAgreementStatus.Funded,
      previousStatus: none(),
      clientReviewed: false,
      providerReviewed: true,
      rentPayer: addrB,
      escrowVaultBump: 251,
      bump: 250,
    });

    const decoded = decodeProgramAccountBase64(
      PACTUM_ESCROW_PROGRAM_ADDRESS,
      pubkey,
      Buffer.from(bytes).toString("base64"),
    );

    expect(decoded).toEqual({
      kind: "Agreement",
      pda: pubkey,
      offerPda: String(addrA),
      clientAuthority: String(addrB),
      providerAuthority: String(addrC),
      nonce: "11",
      totalAmount: "2000000",
      providerBond: "200000",
      clientBond: "200000",
      releasedAmount: "500000",
      status: "Funded",
      deliverableHash: Buffer.from(deliverableHash).toString("hex"),
      clientReviewed: false,
      providerReviewed: true,
    });
  });

  it("decodes Dispute", () => {
    const bytes = getDisputeEncoder().encode({
      agreement: addrA,
      marketplace: addrB,
      client: addrC,
      provider: addrA,
      openedBy: DisputeParty.Client,
      mode: ProgramDisputeMode.DecentralizedJury,
      clientEvidence: none(),
      providerEvidence: none(),
      status: ProgramDisputeStatus.Voting,
      outcome: some(DisputeOutcome.ClientWins),
      isReservation: false,
      createdAt: 1_700_000_000n,
      phaseStartedAt: 1_700_001_000n,
      rentPayer: addrC,
      bump: 249,
    });

    const decoded = decodeProgramAccountBase64(
      PACTUM_DISPUTES_PROGRAM_ADDRESS,
      pubkey,
      Buffer.from(bytes).toString("base64"),
    );

    expect(decoded).toEqual({
      kind: "Dispute",
      pda: pubkey,
      agreementPda: String(addrA),
      isReservation: false,
      mode: "DecentralizedJury",
      status: "Voting",
      initiatorWallet: String(addrC),
    });
  });

  it("returns null for unknown program or short data", () => {
    expect(
      decodeProgramAccountBase64("UnknownProgram", pubkey, "AAAA"),
    ).toBeNull();
  });
});
