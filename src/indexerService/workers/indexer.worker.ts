import { PACTUM_CORE_PROGRAM_ADDRESS } from "@GestLabs2-0/pactum-core";
import { PACTUM_DISPUTES_PROGRAM_ADDRESS } from "@GestLabs2-0/pactum-disputes";
import { PACTUM_ESCROW_PROGRAM_ADDRESS } from "@GestLabs2-0/pactum-escrow";
import {
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
} from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import { address } from "@solana/kit";

import type { SolanaService } from "@/shared/solana/solana.service";
import {
  decodeProgramAccountBase64,
  type ProgramIdsConfig,
} from "@/src/indexerService/app/codamaSyncMapper";
import type { ForIndexingEvents } from "@/src/indexerService/ports/drivers/ForIndexingEvents";

const INITIAL_RETRY_DELAY_MS = 1_000;
const MAX_RETRY_DELAY_MS = 30_000;

export interface ProgramNotificationPayload {
  context: { slot: bigint | number | string };
  value: {
    pubkey: string;
    account: {
      data: readonly [string, string] | string;
    };
  };
}

export class IndexerWorker implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(IndexerWorker.name);
  private abortController: AbortController | null = null;

  constructor(
    private readonly solana: SolanaService,
    private readonly indexer: ForIndexingEvents,
    private readonly configService: ConfigService,
  ) {}

  onModuleInit(): void {
    const enabled =
      this.configService.get<string>("INDEXER_ENABLED", "false") === "true";
    if (!enabled) {
      this.logger.log("IndexerWorker disabled (INDEXER_ENABLED !== true)");
      return;
    }

    this.abortController = new AbortController();
    const programs = this.resolveProgramIds();
    const programIds = [
      programs.coreProgramId,
      programs.escrowProgramId,
      programs.disputesProgramId,
    ].filter((id): id is string => Boolean(id));

    for (const programId of programIds) {
      void this.subscribeLoop(programId, programs, this.abortController.signal);
    }

    this.logger.log(
      `IndexerWorker WebSocket subscriptions started (${programIds.length} programs, ws=${this.solana.wsUrl})`,
    );
  }

  onModuleDestroy(): void {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
  }

  resolveProgramIds(): ProgramIdsConfig {
    return {
      coreProgramId:
        this.configService.get<string>("PACTUM_CORE_PROGRAM_ID")?.trim() ||
        PACTUM_CORE_PROGRAM_ADDRESS,
      escrowProgramId:
        this.configService.get<string>("PACTUM_ESCROW_PROGRAM_ID")?.trim() ||
        PACTUM_ESCROW_PROGRAM_ADDRESS,
      disputesProgramId:
        this.configService.get<string>("PACTUM_DISPUTES_PROGRAM_ID")?.trim() ||
        PACTUM_DISPUTES_PROGRAM_ADDRESS,
    };
  }

  async handleProgramNotification(
    programId: string,
    notification: ProgramNotificationPayload,
    programs: ProgramIdsConfig = this.resolveProgramIds(),
  ): Promise<boolean> {
    const pubkey = String(notification.value.pubkey);
    const slot = String(notification.context.slot);
    const rawData = notification.value.account.data;
    const base64Data = Array.isArray(rawData) ? rawData[0] : String(rawData);

    const decoded = decodeProgramAccountBase64(
      programId,
      pubkey,
      base64Data,
      programs,
    );
    if (!decoded) {
      return false;
    }

    await this.indexer.syncDecodedAccount(decoded);
    await this.indexer.recordEventIfNew({
      signature: `ws:${pubkey}:${slot}`.slice(0, 88),
      eventIndex: 0,
      programId,
      eventName: decoded.kind,
      slot,
      payload: {
        pubkey,
        kind: decoded.kind,
      },
    });
    return true;
  }

  private async subscribeLoop(
    programId: string,
    programs: ProgramIdsConfig,
    signal: AbortSignal,
  ): Promise<void> {
    let retryDelayMs = INITIAL_RETRY_DELAY_MS;

    while (!signal.aborted) {
      try {
        const notifications = await this.solana.rpcSubscriptions
          .programNotifications(address(programId), {
            encoding: "base64",
            commitment: "confirmed",
          })
          .subscribe({ abortSignal: signal });

        retryDelayMs = INITIAL_RETRY_DELAY_MS;
        this.logger.log(`Subscribed to programNotifications for ${programId}`);

        for await (const notification of notifications) {
          if (signal.aborted) {
            break;
          }
          try {
            await this.handleProgramNotification(
              programId,
              notification as unknown as ProgramNotificationPayload,
              programs,
            );
          } catch (error) {
            this.logger.error(
              `Failed to process notification for program ${programId}`,
              error,
            );
          }
        }
      } catch (error) {
        if (signal.aborted) {
          break;
        }
        this.logger.warn(
          `WebSocket subscription error for ${programId}, reconnecting in ${retryDelayMs}ms`,
          error,
        );
      }

      if (!signal.aborted) {
        await this.sleep(retryDelayMs, signal);
        retryDelayMs = Math.min(retryDelayMs * 2, MAX_RETRY_DELAY_MS);
      }
    }
  }

  private sleep(ms: number, signal: AbortSignal): Promise<void> {
    return new Promise((resolve) => {
      if (signal.aborted) {
        resolve();
        return;
      }
      const timer = setTimeout(() => {
        signal.removeEventListener("abort", onAbort);
        resolve();
      }, ms);
      const onAbort = () => {
        clearTimeout(timer);
        resolve();
      };
      signal.addEventListener("abort", onAbort, { once: true });
    });
  }
}
