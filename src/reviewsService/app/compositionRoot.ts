import { ReviewsCore } from "@/src/reviewsService/app/reviewsCore";
import type { ForReviewsRepo } from "@/src/reviewsService/ports/drivens/ForReviewsRepo";

export function compose(repo: ForReviewsRepo): ReviewsCore {
  return new ReviewsCore(repo);
}
