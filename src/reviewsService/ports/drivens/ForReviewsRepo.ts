import type { ClientReview } from "@/src/reviewsService/entities/clientReview.entity";
import type { ProviderReview } from "@/src/reviewsService/entities/providerReview.entity";

export interface CreateAgreementReviewOutcome {
  status:
    | "ok"
    | "user_not_found"
    | "agreement_not_found"
    | "forbidden"
    | "already_reviewed";
  review?: ClientReview | ProviderReview;
}

export interface ForReviewsRepo {
  findProviderReviews(providerId: string): Promise<ProviderReview[]>;
  createAgreementReview(
    agreementPda: string,
    privyDid: string,
    rating: number,
    comment: string,
  ): Promise<CreateAgreementReviewOutcome>;
}
