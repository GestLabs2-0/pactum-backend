import type { CreateReviewInput } from "@/src/reviewsService/app/schemas/review.schemas";
import type { ClientReview } from "@/src/reviewsService/entities/clientReview.entity";
import type { ProviderReview } from "@/src/reviewsService/entities/providerReview.entity";

export interface ForManagingReviews {
  getProviderReviews(providerId: string): Promise<ProviderReview[]>;
  submitAgreementReview(
    agreementPda: string,
    privyDid: string,
    input: CreateReviewInput,
  ): Promise<ClientReview | ProviderReview>;
}
