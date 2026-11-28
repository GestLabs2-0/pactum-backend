import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import { Offer } from "@/src/offersService/entities/offer.entity";
import type {
  ActiveOfferSummary,
  ForOffersRepo,
  ListActiveOffersOutcome,
} from "@/src/offersService/ports/drivens/ForOffersRepo";

@Injectable()
export class OffersRepoService implements ForOffersRepo {
  constructor(
    @InjectRepository(Offer)
    private readonly repo: Repository<Offer>,
    @InjectRepository(Marketplace)
    private readonly marketplaceRepo: Repository<Marketplace>,
  ) {}

  findByPda(pda: string): Promise<Offer | null> {
    return this.repo.findOne({ where: { pda } });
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
          id: provider?.id ?? offer.marketplaceProviderId,
          authority: provider?.authority ?? "",
          completedAgreements: provider?.completedAgreements ?? 0,
          ratingAvg,
        },
      };
    });

    return { marketplaceExists: true, items, total };
  }
}
