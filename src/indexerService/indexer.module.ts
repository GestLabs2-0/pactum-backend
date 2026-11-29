import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";

import { SolanaService } from "@/shared/solana/solana.service";
import { Agreement } from "@/src/agreementsService/entities/agreement.entity";
import { DateRangeAgreement } from "@/src/agreementsService/entities/dateRangeAgreement.entity";
import { Dispute } from "@/src/disputesService/entities/dispute.entity";
import { MarketplaceJudge } from "@/src/disputesService/entities/marketplaceJudge.entity";
import { IndexerRepoService } from "@/src/indexerService/adapters/drivens/indexerRepo.service";
import { compose } from "@/src/indexerService/app/compositionRoot";
import { IndexedEvent } from "@/src/indexerService/entities/indexedEvent.entity";
import type { ForIndexingEvents } from "@/src/indexerService/ports/drivers/ForIndexingEvents";
import {
  FOR_INDEXING_EVENTS,
  INDEXER_WORKER,
} from "@/src/indexerService/tokens";
import { IndexerWorker } from "@/src/indexerService/workers/indexer.worker";
import { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import { MarketplaceClient } from "@/src/marketplacesService/entities/marketplaceClient.entity";
import { MarketplaceIntegrator } from "@/src/marketplacesService/entities/marketplaceIntegrator.entity";
import { MarketplaceProvider } from "@/src/marketplacesService/entities/marketplaceProvider.entity";
import { Offer } from "@/src/offersService/entities/offer.entity";
import { User } from "@/src/usersService/entities/user.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      IndexedEvent,
      User,
      Marketplace,
      MarketplaceClient,
      MarketplaceProvider,
      MarketplaceIntegrator,
      MarketplaceJudge,
      Offer,
      Agreement,
      DateRangeAgreement,
      Dispute,
    ]),
  ],
  providers: [
    IndexerRepoService,
    {
      provide: FOR_INDEXING_EVENTS,
      inject: [IndexerRepoService],
      useFactory: (repo: IndexerRepoService) => compose(repo),
    },
    {
      provide: INDEXER_WORKER,
      inject: [SolanaService, FOR_INDEXING_EVENTS, ConfigService],
      useFactory: (
        solana: SolanaService,
        indexer: ForIndexingEvents,
        configService: ConfigService,
      ) => new IndexerWorker(solana, indexer, configService),
    },
  ],
  exports: [TypeOrmModule],
})
export class IndexerModule {}
