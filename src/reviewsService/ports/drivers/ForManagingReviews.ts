import type { ProviderReview } from "@/src/reviewsService/entities/providerReview.entity";

export interface ForManagingReviews {
  getProviderReviews(providerId: string): Promise<ProviderReview[]>;
}
