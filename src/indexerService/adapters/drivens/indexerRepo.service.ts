import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { Agreement } from "@/src/agreementsService/entities/agreement.entity";
import { DateRangeAgreement } from "@/src/agreementsService/entities/dateRangeAgreement.entity";
import { Dispute } from "@/src/disputesService/entities/dispute.entity";
import { MarketplaceJudge } from "@/src/disputesService/entities/marketplaceJudge.entity";
import type {
  IndexedEventInput,
  SyncedAccountInput,
  SyncedAgreementInput,
  SyncedClientInput,
  SyncedDateRangeAgreementInput,
  SyncedDisputeInput,
  SyncedIntegratorInput,
  SyncedJudgeInput,
  SyncedMarketplaceInput,
  SyncedOfferInput,
  SyncedProviderInput,
  SyncedUserMainAccInput,
} from "@/src/indexerService/app/schemas/indexer.schemas";
import { IndexedEvent } from "@/src/indexerService/entities/indexedEvent.entity";
import type { ForIndexerRepo } from "@/src/indexerService/ports/drivens/ForIndexerRepo";
import { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import { MarketplaceClient } from "@/src/marketplacesService/entities/marketplaceClient.entity";
import { MarketplaceIntegrator } from "@/src/marketplacesService/entities/marketplaceIntegrator.entity";
import { MarketplaceProvider } from "@/src/marketplacesService/entities/marketplaceProvider.entity";
import { Offer } from "@/src/offersService/entities/offer.entity";
import { User } from "@/src/usersService/entities/user.entity";

@Injectable()
export class IndexerRepoService implements ForIndexerRepo {
  private readonly logger = new Logger(IndexerRepoService.name);

  constructor(
    @InjectRepository(IndexedEvent)
    private readonly eventsRepo: Repository<IndexedEvent>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    @InjectRepository(Marketplace)
    private readonly marketplacesRepo: Repository<Marketplace>,
    @InjectRepository(MarketplaceClient)
    private readonly clientsRepo: Repository<MarketplaceClient>,
    @InjectRepository(MarketplaceProvider)
    private readonly providersRepo: Repository<MarketplaceProvider>,
    @InjectRepository(MarketplaceIntegrator)
    private readonly integratorsRepo: Repository<MarketplaceIntegrator>,
    @InjectRepository(MarketplaceJudge)
    private readonly judgesRepo: Repository<MarketplaceJudge>,
    @InjectRepository(Offer)
    private readonly offersRepo: Repository<Offer>,
    @InjectRepository(Agreement)
    private readonly agreementsRepo: Repository<Agreement>,
    @InjectRepository(DateRangeAgreement)
    private readonly dateRangeAgreementsRepo: Repository<DateRangeAgreement>,
    @InjectRepository(Dispute)
    private readonly disputesRepo: Repository<Dispute>,
  ) {}

  findLatestByProgram(programId: string): Promise<IndexedEvent | null> {
    return this.eventsRepo.findOne({
      where: { programId },
      order: { processedAt: "DESC" },
    });
  }

  async existsSignatureEvent(
    signature: string,
    eventIndex: number,
  ): Promise<boolean> {
    const count = await this.eventsRepo.count({
      where: { signature, eventIndex },
    });
    return count > 0;
  }

  saveEvent(event: IndexedEventInput): Promise<IndexedEvent> {
    const entity = this.eventsRepo.create({
      signature: event.signature,
      eventIndex: event.eventIndex,
      programId: event.programId,
      eventName: event.eventName,
      slot: event.slot,
      payload: event.payload,
      processedAt: new Date(),
    });
    return this.eventsRepo.save(entity);
  }

  async upsertSyncedAccount(account: SyncedAccountInput): Promise<void> {
    switch (account.kind) {
      case "UserMainAcc":
        return this.upsertUserMainAcc(account);
      case "Marketplace":
        return this.upsertMarketplace(account);
      case "Client":
        return this.upsertClient(account);
      case "Provider":
        return this.upsertProvider(account);
      case "IntegratorProfile":
        return this.upsertIntegrator(account);
      case "Judge":
        return this.upsertJudge(account);
      case "Offer":
        return this.upsertOffer(account);
      case "Agreement":
        return this.upsertAgreement(account);
      case "DateRangeAgreement":
        return this.upsertDateRangeAgreement(account);
      case "Dispute":
        return this.upsertDispute(account);
    }
  }

  private async upsertUserMainAcc(
    account: SyncedUserMainAccInput,
  ): Promise<void> {
    const user = await this.usersRepo.findOne({
      where: { walletAddress: account.authority },
    });
    if (!user) {
      return;
    }

    user.userMainAcc = account.pda;
    user.attestation = account.attestation;
    if (account.attestation) {
      user.isVerified = true;
    }
    await this.usersRepo.save(user);
  }

  private async upsertMarketplace(
    account: SyncedMarketplaceInput,
  ): Promise<void> {
    const existing = await this.marketplacesRepo.findOne({
      where: { pda: account.pda },
    });
    const entity =
      existing ?? this.marketplacesRepo.create({ pda: account.pda });

    entity.marketId = account.marketId;
    entity.name = account.name;
    entity.committee = account.committee;
    entity.disputeMode = account.disputeMode;
    entity.integratorPolicy = account.integratorPolicy;
    entity.clientRequiresKyc = account.clientRequiresKyc;
    entity.minJuryFee = account.minJuryFee;
    entity.isActive = account.isActive;

    await this.marketplacesRepo.save(entity);
  }

  private async upsertClient(account: SyncedClientInput): Promise<void> {
    const marketplace = await this.marketplacesRepo.findOne({
      where: { pda: account.marketplacePda },
    });
    if (!marketplace) {
      this.logger.warn(
        `Skipping Client ${account.pda}: Marketplace ${account.marketplacePda} not found`,
      );
      return;
    }

    const user = await this.usersRepo.findOne({
      where: { walletAddress: account.authority },
    });
    const existing = await this.clientsRepo.findOne({
      where: { pda: account.pda },
    });
    const entity = existing ?? this.clientsRepo.create({ pda: account.pda });

    entity.marketplaceId = marketplace.id;
    entity.userId = user?.id ?? existing?.userId ?? null;
    entity.authority = account.authority;
    entity.completedAgreements = account.completedAgreements;
    entity.cancelledAgreements = account.cancelledAgreements;
    entity.disputesWon = account.disputesWon;
    entity.disputesLost = account.disputesLost;
    entity.totalReviews = account.totalReviews;
    entity.totalScore = account.totalScore;
    entity.isBanned = account.isBanned;

    await this.clientsRepo.save(entity);
  }

  private async upsertProvider(account: SyncedProviderInput): Promise<void> {
    const marketplace = await this.marketplacesRepo.findOne({
      where: { pda: account.marketplacePda },
    });
    if (!marketplace) {
      this.logger.warn(
        `Skipping Provider ${account.pda}: Marketplace ${account.marketplacePda} not found`,
      );
      return;
    }

    const user = await this.usersRepo.findOne({
      where: { walletAddress: account.authority },
    });
    const existing = await this.providersRepo.findOne({
      where: { pda: account.pda },
    });
    const entity = existing ?? this.providersRepo.create({ pda: account.pda });

    entity.marketplaceId = marketplace.id;
    entity.userId = user?.id ?? existing?.userId ?? null;
    entity.authority = account.authority;
    entity.offerCount = account.offerCount;
    entity.completedAgreements = account.completedAgreements;
    entity.cancelledAgreements = account.cancelledAgreements;
    entity.disputesWon = account.disputesWon;
    entity.disputesLost = account.disputesLost;
    entity.totalReviews = account.totalReviews;
    entity.totalScore = account.totalScore;
    entity.isBanned = account.isBanned;

    await this.providersRepo.save(entity);
  }

  private async upsertIntegrator(
    account: SyncedIntegratorInput,
  ): Promise<void> {
    const marketplace = await this.marketplacesRepo.findOne({
      where: { pda: account.marketplacePda },
    });
    if (!marketplace) {
      this.logger.warn(
        `Skipping Integrator ${account.pda}: Marketplace ${account.marketplacePda} not found`,
      );
      return;
    }

    const user = await this.usersRepo.findOne({
      where: { walletAddress: account.authority },
    });
    const existing = await this.integratorsRepo.findOne({
      where: { pda: account.pda },
    });
    const entity =
      existing ?? this.integratorsRepo.create({ pda: account.pda });

    entity.marketplaceId = marketplace.id;
    entity.userId = user?.id ?? existing?.userId ?? null;
    entity.authority = account.authority;
    entity.defaultFeeBps = account.defaultFeeBps;
    entity.isActive = account.isActive;
    entity.isBanned = account.isBanned;

    await this.integratorsRepo.save(entity);
  }

  private async upsertJudge(account: SyncedJudgeInput): Promise<void> {
    const marketplace = await this.marketplacesRepo.findOne({
      where: { pda: account.marketplacePda },
    });
    if (!marketplace) {
      this.logger.warn(
        `Skipping Judge ${account.pda}: Marketplace ${account.marketplacePda} not found`,
      );
      return;
    }

    const user = await this.usersRepo.findOne({
      where: { walletAddress: account.authority },
    });
    const existing = await this.judgesRepo.findOne({
      where: { pda: account.pda },
    });
    const entity = existing ?? this.judgesRepo.create({ pda: account.pda });

    entity.marketplaceId = marketplace.id;
    entity.userId = user?.id ?? existing?.userId ?? null;
    entity.authority = account.authority;
    entity.stakedAmount = account.stakedAmount;
    entity.isActive = account.isActive;

    await this.judgesRepo.save(entity);
  }

  private async upsertOffer(account: SyncedOfferInput): Promise<void> {
    const existing = await this.offersRepo.findOne({
      where: { pda: account.pda },
    });
    const entity =
      existing ??
      this.offersRepo.create({
        pda: account.pda,
        marketplaceId: null,
        marketplaceProviderId: null,
        metadata: {
          title: "",
          summary: "",
          category: "",
          deliverables: [],
          tags: [],
        },
      });

    entity.offerId = account.offerId;
    entity.pricingType = account.pricingType;
    entity.basePrice = account.basePrice;
    entity.providerBond = account.providerBond;
    entity.requiredClientBond = account.requiredClientBond;
    entity.approvalWindowSecs = account.approvalWindowSecs;
    entity.juryFee = account.juryFee;
    entity.status = account.isActive ? "Active" : "Closed";

    await this.offersRepo.save(entity);
  }

  private async upsertAgreement(account: SyncedAgreementInput): Promise<void> {
    const offer = await this.offersRepo.findOne({
      where: { pda: account.offerPda },
    });
    if (!offer) {
      this.logger.warn(
        `Skipping Agreement ${account.pda}: Offer ${account.offerPda} not found`,
      );
      return;
    }

    const clientWhere = offer.marketplaceId
      ? {
          marketplaceId: offer.marketplaceId,
          authority: account.clientAuthority,
        }
      : { authority: account.clientAuthority };
    const providerWhere = offer.marketplaceId
      ? {
          marketplaceId: offer.marketplaceId,
          authority: account.providerAuthority,
        }
      : { authority: account.providerAuthority };

    const [client, provider] = await Promise.all([
      this.clientsRepo.findOne({ where: clientWhere }),
      this.providersRepo.findOne({ where: providerWhere }),
    ]);

    if (!client || !provider) {
      this.logger.warn(
        `Skipping Agreement ${account.pda}: Client or Provider not found`,
      );
      return;
    }

    const existing = await this.agreementsRepo.findOne({
      where: { pda: account.pda },
    });
    const entity =
      existing ??
      this.agreementsRepo.create({
        pda: account.pda,
        vaultPda: null,
        deliverableNote: null,
      });

    entity.offerId = offer.id;
    entity.marketplaceClientId = client.id;
    entity.marketplaceProviderId = provider.id;
    entity.nonce = account.nonce;
    entity.totalAmount = account.totalAmount;
    entity.providerBond = account.providerBond;
    entity.clientBond = account.clientBond;
    entity.releasedAmount = account.releasedAmount;
    entity.status = account.status;
    entity.deliverableHash = account.deliverableHash;
    entity.clientReviewed = account.clientReviewed;
    entity.providerReviewed = account.providerReviewed;

    await this.agreementsRepo.save(entity);
  }

  private async upsertDateRangeAgreement(
    account: SyncedDateRangeAgreementInput,
  ): Promise<void> {
    const [marketplace, offer] = await Promise.all([
      this.marketplacesRepo.findOne({ where: { pda: account.marketplacePda } }),
      this.offersRepo.findOne({ where: { pda: account.offerPda } }),
    ]);

    if (!marketplace || !offer) {
      this.logger.warn(
        `Skipping DateRangeAgreement ${account.pda}: Marketplace or Offer not found`,
      );
      return;
    }

    const [client, provider] = await Promise.all([
      this.clientsRepo.findOne({
        where: {
          marketplaceId: marketplace.id,
          authority: account.clientAuthority,
        },
      }),
      this.providersRepo.findOne({
        where: {
          marketplaceId: marketplace.id,
          authority: account.providerAuthority,
        },
      }),
    ]);

    if (!client || !provider) {
      this.logger.warn(
        `Skipping DateRangeAgreement ${account.pda}: Client or Provider not found`,
      );
      return;
    }

    const existing = await this.dateRangeAgreementsRepo.findOne({
      where: { pda: account.pda },
    });
    const entity =
      existing ??
      this.dateRangeAgreementsRepo.create({
        pda: account.pda,
        vaultPda: null,
      });

    entity.marketplaceId = marketplace.id;
    entity.offerId = offer.id;
    entity.marketplaceClientId = client.id;
    entity.marketplaceProviderId = provider.id;
    entity.checkIn = account.checkIn;
    entity.checkOut = account.checkOut;
    entity.totalAmount = account.totalAmount;
    entity.providerBond = account.providerBond;
    entity.clientBond = account.clientBond;
    entity.cancellationPolicy = account.cancellationPolicy;
    entity.providerCancellationPenaltyPct =
      account.providerCancellationPenaltyPct;
    entity.status = account.status;
    entity.clientReviewed = account.clientReviewed;
    entity.providerReviewed = account.providerReviewed;

    await this.dateRangeAgreementsRepo.save(entity);
  }

  private async upsertDispute(account: SyncedDisputeInput): Promise<void> {
    let agreementId: string | null = null;
    let dateRangeAgreementId: string | null = null;

    if (account.isReservation) {
      const dateRangeAgreement = await this.dateRangeAgreementsRepo.findOne({
        where: { pda: account.agreementPda },
      });
      if (!dateRangeAgreement) {
        this.logger.warn(
          `Skipping Dispute ${account.pda}: DateRangeAgreement ${account.agreementPda} not found`,
        );
        return;
      }
      dateRangeAgreementId = dateRangeAgreement.id;
    } else {
      const agreement = await this.agreementsRepo.findOne({
        where: { pda: account.agreementPda },
      });
      if (!agreement) {
        this.logger.warn(
          `Skipping Dispute ${account.pda}: Agreement ${account.agreementPda} not found`,
        );
        return;
      }
      agreementId = agreement.id;
    }

    const existing = await this.disputesRepo.findOne({
      where: { pda: account.pda },
    });
    const entity =
      existing ??
      this.disputesRepo.create({
        pda: account.pda,
        reason: "",
      });

    entity.agreementId = agreementId;
    entity.dateRangeAgreementId = dateRangeAgreementId;
    entity.mode = account.mode;
    entity.status = account.status;
    entity.initiatorWallet = account.initiatorWallet;

    await this.disputesRepo.save(entity);
  }
}
