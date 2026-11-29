import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { DisputesRepoService } from "@/src/disputesService/adapters/drivens/disputesRepo.service";
import { DisputesController } from "@/src/disputesService/adapters/drivers/disputes.controller";
import { compose } from "@/src/disputesService/app/compositionRoot";
import { Dispute } from "@/src/disputesService/entities/dispute.entity";
import { MarketplaceJudge } from "@/src/disputesService/entities/marketplaceJudge.entity";
import { FOR_MANAGING_DISPUTES } from "@/src/disputesService/tokens";

@Module({
  imports: [TypeOrmModule.forFeature([Dispute, MarketplaceJudge])],
  controllers: [DisputesController],
  providers: [
    DisputesRepoService,
    {
      provide: FOR_MANAGING_DISPUTES,
      inject: [DisputesRepoService],
      useFactory: (repo: DisputesRepoService) => compose(repo),
    },
  ],
  exports: [TypeOrmModule],
})
export class DisputesModule {}
