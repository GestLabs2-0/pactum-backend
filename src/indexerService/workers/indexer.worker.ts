import { Logger } from "@nestjs/common";

import type { SolanaService } from "@/shared/solana/solana.service";
import type { ForIndexingEvents } from "@/src/indexerService/ports/drivers/ForIndexingEvents";

export class IndexerWorker {
  private readonly logger = new Logger(IndexerWorker.name);

  constructor(
    readonly _solana: SolanaService,
    readonly _indexer: ForIndexingEvents,
  ) {
    this.logger.debug("IndexerWorker initialized");
  }
}
