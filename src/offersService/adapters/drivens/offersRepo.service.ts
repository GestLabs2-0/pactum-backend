import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import { MarketplaceProvider } from "@/src/marketplacesService/entities/marketplaceProvider.entity";
import { Offer } from "@/src/offersService/entities/offer.entity";
import type {
  ActiveOfferSummary,
  CreateOfferDraftOutcome,
  CreateOfferDraftRecord,
  ForOffersRepo,
  ListActiveOffersOutcome,
  OfferDetail,
} from "@/src/offersService/ports/drivens/ForOffersRepo";
import { ProviderReview } from "@/src/reviewsService/entities/providerReview.entity";
import { User } from "@/src/usersService/entities/user.entity";

@Injectable()
export class OffersRepoService implements ForOffersRepo {
  constructor(
    @InjectRepository(Offer)
    private readonly repo: Repository<Offer>,
    @InjectRepository(Marketplace)
    private readonly marketplaceRepo: Repository<Marketplace>,
    @InjectRepository(MarketplaceProvider)
    private readonly providerRepo: Repository<MarketplaceProvider>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(ProviderReview)
    private readonly providerReviewRepo: Repository<ProviderReview>,
  ) {}

  findByPda(pda: string): Promise<Offer | null> {
    return this.repo.findOne({ where: { pda } });
  }

  async createDraft(
    data: CreateOfferDraftRecord,
  ): Promise<CreateOfferDraftOutcome> {
    const [user, marketplace] = await Promise.all([
      this.userRepo.findOne({ where: { privyDid: data.privyDid } }),
      this.marketplaceRepo.findOne({ where: { pda: data.marketplacePda } }),
    ]);

    if (!user) {
      return { status: "user_not_found" };
    }
    if (!marketplace) {
      return { status: "marketplace_not_found" };
    }

    const provider = await this.providerRepo.findOne({
      where: { marketplaceId: marketplace.id, userId: user.id },
    });
    if (!provider) {
      return { status: "provider_not_found" };
    }

    const entity = this.repo.create({
      marketplaceId: marketplace.id,
      marketplaceProviderId: provider.id,
      offerId: null,
      pda: null,
      pricingType: "Fixed",
      basePrice: data.basePrice,
      providerBond: data.providerBond ?? "0",
      requiredClientBond: data.requiredClientBond ?? "0",
      approvalWindowSecs: String(data.approvalWindowSecs),
      juryFee: marketplace.minJuryFee ?? "0",
      metadata: data.metadata,
      status: "Draft",
    });

    const offer = await this.repo.save(entity);
    return { status: "ok", offer };
  }

  async findActiveByMarketplacePda(
    marketplacePda: string,
    limit: number,
    offset: number,
  ): Promise<ListActiveOffersOutcome> {
    const marketplace = await this.marketplaceRepo.findOne({
      where: { pda: marketplacePda },
    });
    if (!marketplace) {
      return { marketplaceExists: false, items: [], total: 0 };
    }

    const [offers, total] = await this.repo.findAndCount({
      where: { marketplaceId: marketplace.id, status: "Active" },
      relations: { marketplaceProvider: true },
      take: limit,
      skip: offset,
      order: { createdAt: "DESC" },
    });

    const items: ActiveOfferSummary[] = offers.map((offer) => {
      const provider = offer.marketplaceProvider;
      const ratingAvg =
        provider && provider.totalReviews > 0
          ? Number((provider.totalScore / provider.totalReviews).toFixed(2))
          : 0;

      return {
        id: offer.id,
        pda: offer.pda,
        offerId: offer.offerId,
        pricingType: offer.pricingType,
        basePrice: offer.basePrice,
        providerBond: offer.providerBond,
        requiredClientBond: offer.requiredClientBond,
        approvalWindowSecs: offer.approvalWindowSecs,
        juryFee: offer.juryFee,
        metadata: offer.metadata,
        status: offer.status,
        provider: {
          id: provider?.id ?? offer.marketplaceProviderId ?? "",
          authority: provider?.authority ?? "",
          completedAgreements: provider?.completedAgreements ?? 0,
          ratingAvg,
        },
      };
    });

    return { marketplaceExists: true, items, total };
  }

  async findDetailByPda(pda: string): Promise<OfferDetail | null> {
    const offer = await this.repo.findOne({
      where: { pda },
      relations: { marketplaceProvider: true, marketplace: true },
    });
    if (!offer) {
      return null;
    }

    const recentReviews = offer.marketplaceProviderId
      ? await this.providerReviewRepo.find({
          where: { marketplaceProviderId: offer.marketplaceProviderId },
          order: { createdAt: "DESC" },
          take: 10,
        })
      : [];

    return { offer, recentReviews };
  }
}
