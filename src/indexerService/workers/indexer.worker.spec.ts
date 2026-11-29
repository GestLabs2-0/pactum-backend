import {
  getUserMainAccEncoder,
  PACTUM_CORE_PROGRAM_ADDRESS,
} from "@GestLabs2-0/pactum-core";
import type { ConfigService } from "@nestjs/config";
import { address, none } from "@solana/kit";

import type { SolanaService } from "@/shared/solana/solana.service";
import type { ForIndexingEvents } from "@/src/indexerService/ports/drivers/ForIndexingEvents";
import { IndexerWorker } from "@/src/indexerService/workers/indexer.worker";

describe("IndexerWorker", () => {
  const makeIndexer = (): jest.Mocked<ForIndexingEvents> => ({
    getLatestForProgram: jest.fn(),
    recordEventIfNew: jest.fn(),
    syncDecodedAccount: jest.fn(),
  });

  const makeConfig = (values: Record<string, string> = {}) =>
    ({
      get: jest.fn((key: string, defaultValue?: string) => {
        return values[key] ?? defaultValue;
      }),
    }) as unknown as ConfigService;

  it("decodes base64 notification, syncs account, and records event", async () => {
    const indexer = makeIndexer();
    indexer.recordEventIfNew.mockResolvedValue(true);

    const authority = address("11111111111111111111111111111113");
    const pubkey = "11111111111111111111111111111112";
    const bytes = getUserMainAccEncoder().encode({
      authority,
      sasAttestation: none(),
      bump: 255,
    });

    const solana = {
      wsUrl: "wss://devnet.helius-rpc.com",
      rpcSubscriptions: { programNotifications: jest.fn() },
    } as unknown as SolanaService;

    const worker = new IndexerWorker(solana, indexer, makeConfig());
    const handled = await worker.handleProgramNotification(
      PACTUM_CORE_PROGRAM_ADDRESS,
      {
        context: { slot: 999n },
        value: {
          pubkey,
          account: {
            data: [Buffer.from(bytes).toString("base64"), "base64"],
          },
        },
      },
    );

    expect(handled).toBe(true);
    expect(indexer.syncDecodedAccount).toHaveBeenCalledWith({
      kind: "UserMainAcc",
      pda: pubkey,
      authority: String(authority),
      attestation: null,
    });
    expect(indexer.recordEventIfNew).toHaveBeenCalledWith({
      signature: `ws:${pubkey}:999`,
      eventIndex: 0,
      programId: PACTUM_CORE_PROGRAM_ADDRESS,
      eventName: "UserMainAcc",
      slot: "999",
      payload: {
        pubkey,
        kind: "UserMainAcc",
      },
    });
  });

  it("subscribes to programNotifications on init when enabled and aborts on destroy", async () => {
    const indexer = makeIndexer();
    const authority = address("11111111111111111111111111111113");
    const pubkey = "11111111111111111111111111111112";
    const bytes = getUserMainAccEncoder().encode({
      authority,
      sasAttestation: none(),
      bump: 255,
    });

    const subscribeMock = jest.fn(
      async ({ abortSignal }: { abortSignal: AbortSignal }) => {
        async function* stream() {
          yield {
            context: { slot: 100n },
            value: {
              pubkey,
              account: {
                data: [Buffer.from(bytes).toString("base64"), "base64"],
              },
            },
          };
          await new Promise<void>((resolve) => {
            if (abortSignal.aborted) {
              resolve();
              return;
            }
            abortSignal.addEventListener("abort", () => resolve(), {
              once: true,
            });
          });
        }
        return stream();
      },
    );

    const programNotificationsMock = jest.fn(() => ({
      subscribe: subscribeMock,
    }));

    const solana = {
      wsUrl: "wss://devnet.helius-rpc.com",
      rpcSubscriptions: {
        programNotifications: programNotificationsMock,
      },
    } as unknown as SolanaService;

    const worker = new IndexerWorker(
      solana,
      indexer,
      makeConfig({ INDEXER_ENABLED: "true" }),
    );

    worker.onModuleInit();
    await new Promise((resolve) => setTimeout(resolve, 25));

    expect(programNotificationsMock).toHaveBeenCalledTimes(3);
    expect(indexer.syncDecodedAccount).toHaveBeenCalledTimes(1);

    worker.onModuleDestroy();
  });
});
