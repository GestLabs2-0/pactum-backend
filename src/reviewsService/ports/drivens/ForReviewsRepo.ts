import type { ProviderReview } from "@/src/reviewsService/entities/providerReview.entity";

export interface ForReviewsRepo {
  findProviderReviews(providerId: string): Promise<ProviderReview[]>;
}
