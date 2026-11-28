import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import { OffersRepoService } from "@/src/offersService/adapters/drivens/offersRepo.service";
import { OffersController } from "@/src/offersService/adapters/drivers/offers.controller";
import { compose } from "@/src/offersService/app/compositionRoot";
import { Offer } from "@/src/offersService/entities/offer.entity";
import { FOR_MANAGING_OFFERS } from "@/src/offersService/tokens";

@Module({
  imports: [TypeOrmModule.forFeature([Offer, Marketplace])],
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
