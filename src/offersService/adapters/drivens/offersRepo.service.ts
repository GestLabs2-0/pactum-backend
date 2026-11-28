import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { Offer } from "@/src/offersService/entities/offer.entity";
import type {
  ForOffersRepo,
  OfferDetail,
} from "@/src/offersService/ports/drivens/ForOffersRepo";
import { ProviderReview } from "@/src/reviewsService/entities/providerReview.entity";

@Injectable()
export class OffersRepoService implements ForOffersRepo {
  constructor(
    @InjectRepository(Offer)
    private readonly repo: Repository<Offer>,
    @InjectRepository(ProviderReview)
    private readonly providerReviewRepo: Repository<ProviderReview>,
  ) {}

  findByPda(pda: string): Promise<Offer | null> {
    return this.repo.findOne({ where: { pda } });
  }

  async findDetailByPda(pda: string): Promise<OfferDetail | null> {
    const offer = await this.repo.findOne({
      where: { pda },
      relations: { marketplaceProvider: true, marketplace: true },
    });
    if (!offer) {
      return null;
    }

    const recentReviews = await this.providerReviewRepo.find({
      where: { marketplaceProviderId: offer.marketplaceProviderId },
      order: { createdAt: "DESC" },
      take: 10,
    });

    return { offer, recentReviews };
  }
}
