import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { ProviderReview } from "@/src/reviewsService/entities/providerReview.entity";
import type { ForReviewsRepo } from "@/src/reviewsService/ports/drivens/ForReviewsRepo";

@Injectable()
export class ReviewsRepoService implements ForReviewsRepo {
  constructor(
    @InjectRepository(ProviderReview)
    private readonly providerReviewRepo: Repository<ProviderReview>,
  ) {}

  findProviderReviews(providerId: string): Promise<ProviderReview[]> {
    return this.providerReviewRepo.find({
      where: { marketplaceProviderId: providerId },
    });
  }
}
