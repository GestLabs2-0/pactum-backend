import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { OffersRepoService } from "@/src/offersService/adapters/drivens/offersRepo.service";
import { OffersController } from "@/src/offersService/adapters/drivers/offers.controller";
import { compose } from "@/src/offersService/app/compositionRoot";
import { Offer } from "@/src/offersService/entities/offer.entity";
import { FOR_MANAGING_OFFERS } from "@/src/offersService/tokens";
import { ProviderReview } from "@/src/reviewsService/entities/providerReview.entity";

@Module({
  imports: [TypeOrmModule.forFeature([Offer, ProviderReview])],
  controllers: [OffersController],
  providers: [
    OffersRepoService,
    {
      provide: FOR_MANAGING_OFFERS,
      inject: [OffersRepoService],
      useFactory: (repo: OffersRepoService) => compose(repo),
    },
  ],
  exports: [TypeOrmModule],
})
export class OffersModule {}
