import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";

import { SolanaService } from "@/shared/solana/solana.service";
import { IndexerRepoService } from "@/src/indexerService/adapters/drivens/indexerRepo.service";
import { compose } from "@/src/indexerService/app/compositionRoot";
import { IndexedEvent } from "@/src/indexerService/entities/indexedEvent.entity";
import type { ForIndexingEvents } from "@/src/indexerService/ports/drivers/ForIndexingEvents";
import {
  FOR_INDEXING_EVENTS,
  INDEXER_WORKER,
} from "@/src/indexerService/tokens";
import { IndexerWorker } from "@/src/indexerService/workers/indexer.worker";

@Module({
  imports: [TypeOrmModule.forFeature([IndexedEvent])],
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
