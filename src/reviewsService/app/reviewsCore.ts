import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";

import type { CreateReviewInput } from "@/src/reviewsService/app/schemas/review.schemas";
import type { ForReviewsRepo } from "@/src/reviewsService/ports/drivens/ForReviewsRepo";
import type { ForManagingReviews } from "@/src/reviewsService/ports/drivers/ForManagingReviews";

export class ReviewsCore implements ForManagingReviews {
  constructor(private readonly repo: ForReviewsRepo) {}

  getProviderReviews(providerId: string) {
    return this.repo.findProviderReviews(providerId);
  }

  async submitAgreementReview(
    agreementPda: string,
    privyDid: string,
    input: CreateReviewInput,
  ) {
    const outcome = await this.repo.createAgreementReview(
      agreementPda,
      privyDid,
      input.rating,
      input.comment,
    );

    if (outcome.status === "user_not_found") {
      throw new NotFoundException("User not found");
    }
    if (outcome.status === "agreement_not_found") {
      throw new NotFoundException("Agreement not found");
    }
    if (outcome.status === "forbidden") {
      throw new ForbiddenException("Access denied to review this agreement");
    }
    if (outcome.status === "already_reviewed" || !outcome.review) {
      throw new ConflictException(
        "Review already submitted for this agreement",
      );
    }

    return outcome.review;
  }
}
