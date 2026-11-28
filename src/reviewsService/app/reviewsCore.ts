import type { ForReviewsRepo } from "@/src/reviewsService/ports/drivens/ForReviewsRepo";
import type { ForManagingReviews } from "@/src/reviewsService/ports/drivers/ForManagingReviews";

export class ReviewsCore implements ForManagingReviews {
  constructor(private readonly repo: ForReviewsRepo) {}

  getProviderReviews(providerId: string) {
    return this.repo.findProviderReviews(providerId);
  }
}
