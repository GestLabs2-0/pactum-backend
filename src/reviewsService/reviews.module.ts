import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Agreement } from "@/src/agreementsService/entities/agreement.entity";
import { ReviewsRepoService } from "@/src/reviewsService/adapters/drivens/reviewsRepo.service";
import { ReviewsController } from "@/src/reviewsService/adapters/drivers/reviews.controller";
import { compose } from "@/src/reviewsService/app/compositionRoot";
import { ClientReview } from "@/src/reviewsService/entities/clientReview.entity";
import { ProviderReview } from "@/src/reviewsService/entities/providerReview.entity";
import { FOR_MANAGING_REVIEWS } from "@/src/reviewsService/tokens";
import { User } from "@/src/usersService/entities/user.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([ClientReview, ProviderReview, Agreement, User]),
  ],
  controllers: [ReviewsController],
  providers: [
    ReviewsRepoService,
    {
      provide: FOR_MANAGING_REVIEWS,
      inject: [ReviewsRepoService],
      useFactory: (repo: ReviewsRepoService) => compose(repo),
    },
  ],
  exports: [TypeOrmModule],
})
export class ReviewsModule {}
