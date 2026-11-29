import { IndexerCore } from "@/src/indexerService/app/indexerCore";
import type { SyncedAccountInput } from "@/src/indexerService/app/schemas/indexer.schemas";
import type { IndexedEvent } from "@/src/indexerService/entities/indexedEvent.entity";
import type { ForIndexerRepo } from "@/src/indexerService/ports/drivens/ForIndexerRepo";

describe("IndexerCore", () => {
  const makeRepo = (): jest.Mocked<ForIndexerRepo> => ({
    findLatestByProgram: jest.fn(),
    existsSignatureEvent: jest.fn(),
    saveEvent: jest.fn(),
    upsertSyncedAccount: jest.fn(),
  });

  const sampleEvent = {
    signature: "ws:11111111111111111111111111111112:123456",
    eventIndex: 0,
    programId: "11111111111111111111111111111111",
    eventName: "Marketplace",
    slot: "123456",
    payload: { kind: "Marketplace" },
  };

  it("saves new event and returns true", async () => {
    const repo = makeRepo();
    repo.existsSignatureEvent.mockResolvedValue(false);
    repo.saveEvent.mockResolvedValue({
      id: "evt-1",
      ...sampleEvent,
    } as unknown as IndexedEvent);

    const core = new IndexerCore(repo);
    const recorded = await core.recordEventIfNew(sampleEvent);

    expect(recorded).toBe(true);
    expect(repo.saveEvent).toHaveBeenCalledWith(sampleEvent);
  });

  it("skips duplicate event and returns false", async () => {
    const repo = makeRepo();
    repo.existsSignatureEvent.mockResolvedValue(true);

    const core = new IndexerCore(repo);
    const recorded = await core.recordEventIfNew(sampleEvent);

    expect(recorded).toBe(false);
    expect(repo.saveEvent).not.toHaveBeenCalled();
  });

  it("delegates syncDecodedAccount to repo.upsertSyncedAccount", async () => {
    const repo = makeRepo();
    const core = new IndexerCore(repo);
    const account: SyncedAccountInput = {
      kind: "UserMainAcc",
      pda: "11111111111111111111111111111112",
      authority: "11111111111111111111111111111113",
      attestation: null,
    };

    await core.syncDecodedAccount(account);
    expect(repo.upsertSyncedAccount).toHaveBeenCalledWith(account);
  });
});
