import {
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
} from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import { address } from "@solana/kit";

import type { SolanaService } from "@/shared/solana/solana.service";
import type { ForIndexingEvents } from "@/src/indexerService/ports/drivers/ForIndexingEvents";

const DEFAULT_POLL_INTERVAL_MS = 15_000;

export class IndexerWorker implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(IndexerWorker.name);
  private timer: NodeJS.Timeout | null = null;
  private isRunning = false;

  constructor(
    private readonly solana: SolanaService,
    private readonly indexer: ForIndexingEvents,
    private readonly configService: ConfigService,
  ) {}

  onModuleInit() {
    const enabled =
      this.configService.get<string>("INDEXER_ENABLED", "false") === "true";
    if (!enabled) {
      this.logger.log("IndexerWorker disabled (INDEXER_ENABLED !== true)");
      return;
    }

    const intervalMs = Number(
      this.configService.get<string>(
        "INDEXER_POLL_INTERVAL_MS",
        String(DEFAULT_POLL_INTERVAL_MS),
      ),
    );
    this.timer = setInterval(() => {
      void this.syncOnce();
    }, intervalMs);
    this.logger.log(`IndexerWorker started (interval=${intervalMs}ms)`);
  }

  onModuleDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async syncOnce(): Promise<void> {
    if (this.isRunning) {
      return;
    }
    this.isRunning = true;

    try {
      const programIds = [
        this.configService.get<string>("PACTUM_CORE_PROGRAM_ID"),
        this.configService.get<string>("PACTUM_ESCROW_PROGRAM_ID"),
      ].filter((id): id is string => Boolean(id));

      for (const programId of programIds) {
        await this.syncProgram(programId);
      }
    } catch (error) {
      this.logger.error("IndexerWorker sync cycle failed", error);
    } finally {
      this.isRunning = false;
    }
  }

  private async syncProgram(programId: string): Promise<void> {
    const latest = await this.indexer.getLatestForProgram(programId);
    const signatures = await this.solana.rpc
      .getSignaturesForAddress(address(programId), {
        limit: 25,
      })
      .send();

    for (const sigInfo of signatures) {
      if (latest && sigInfo.signature === latest.signature) {
        break;
      }

      await this.indexer.recordEventIfNew({
        signature: sigInfo.signature,
        eventIndex: 0,
        programId,
        eventName: "SignatureObserved",
        slot: String(sigInfo.slot),
        payload: {
          blockTime: sigInfo.blockTime ? String(sigInfo.blockTime) : null,
          err: sigInfo.err ?? null,
        },
      });
    }
  }
}
