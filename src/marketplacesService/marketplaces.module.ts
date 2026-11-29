import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { MarketplacesRepoService } from "@/src/marketplacesService/adapters/drivens/marketplacesRepo.service";
import { MarketplacesController } from "@/src/marketplacesService/adapters/drivers/marketplaces.controller";
import { compose } from "@/src/marketplacesService/app/compositionRoot";
import { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import { MarketplaceArbiter } from "@/src/marketplacesService/entities/marketplaceArbiter.entity";
import { MarketplaceClient } from "@/src/marketplacesService/entities/marketplaceClient.entity";
import { MarketplaceIntegrator } from "@/src/marketplacesService/entities/marketplaceIntegrator.entity";
import { MarketplaceProvider } from "@/src/marketplacesService/entities/marketplaceProvider.entity";
import { FOR_MANAGING_MARKETPLACES } from "@/src/marketplacesService/tokens";
import { Offer } from "@/src/offersService/entities/offer.entity";
import { User } from "@/src/usersService/entities/user.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Marketplace,
      MarketplaceProvider,
      MarketplaceClient,
      MarketplaceIntegrator,
      MarketplaceArbiter,
      Offer,
      User,
    ]),
  ],
  controllers: [MarketplacesController],
  providers: [
    MarketplacesRepoService,
    {
      provide: FOR_MANAGING_MARKETPLACES,
      inject: [MarketplacesRepoService],
      useFactory: (repo: MarketplacesRepoService) => compose(repo),
    },
  ],
  exports: [TypeOrmModule],
})
export class MarketplacesModule {}
