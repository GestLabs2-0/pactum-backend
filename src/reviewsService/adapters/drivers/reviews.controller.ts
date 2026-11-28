import { Controller, Inject } from "@nestjs/common";

import type { ForManagingReviews } from "@/src/reviewsService/ports/drivers/ForManagingReviews";
import { FOR_MANAGING_REVIEWS } from "@/src/reviewsService/tokens";

@Controller("reviews")
export class ReviewsController {
  constructor(
    @Inject(FOR_MANAGING_REVIEWS)
    readonly _reviews: ForManagingReviews,
  ) {}
}
