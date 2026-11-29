import {
  Body,
  Controller,
  HttpCode,
  Inject,
  Param,
  Post,
  UnauthorizedException,
  UseGuards,
} from "@nestjs/common";

import { CurrentUser } from "@/shared/auth/currentUser.decorator";
import {
  type AuthenticatedUser,
  JwtAuthGuard,
} from "@/shared/auth/jwtAuth.guard";
import { ParseSolAddrPipe } from "@/shared/pipes/parseSolAddr.pipe";
import { buildResponse } from "@/shared/utils/buildResponse";
import type { CreateReviewDto } from "@/src/reviewsService/app/schemas/review.schemas";
import type { ForManagingReviews } from "@/src/reviewsService/ports/drivers/ForManagingReviews";
import { FOR_MANAGING_REVIEWS } from "@/src/reviewsService/tokens";

@Controller("agreements")
export class ReviewsController {
  constructor(
    @Inject(FOR_MANAGING_REVIEWS)
    private readonly reviews: ForManagingReviews,
  ) {}

  @Post(":pda/reviews")
  @HttpCode(201)
  @UseGuards(JwtAuthGuard)
  async submitReview(
    @Param("pda", new ParseSolAddrPipe("Invalid agreement PDA")) pda: string,
    @CurrentUser() authUser: AuthenticatedUser | undefined,
    @Body() body: CreateReviewDto,
  ) {
    if (!authUser) {
      throw new UnauthorizedException("Authentication required");
    }

    const review = await this.reviews.submitAgreementReview(
      pda,
      authUser.privyDid,
      body,
    );
    return buildResponse(review, "Review submitted successfully", true);
  }
}
