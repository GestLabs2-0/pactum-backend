import type {
  IndexedEventInput,
  SyncedAccountInput,
} from "@/src/indexerService/app/schemas/indexer.schemas";
import type { ForIndexerRepo } from "@/src/indexerService/ports/drivens/ForIndexerRepo";
import type { ForIndexingEvents } from "@/src/indexerService/ports/drivers/ForIndexingEvents";

export class IndexerCore implements ForIndexingEvents {
  constructor(private readonly repo: ForIndexerRepo) {}

  getLatestForProgram(programId: string) {
    return this.repo.findLatestByProgram(programId);
  }

  async recordEventIfNew(event: IndexedEventInput): Promise<boolean> {
    const alreadyProcessed = await this.repo.existsSignatureEvent(
      event.signature,
      event.eventIndex,
    );
    if (alreadyProcessed) {
      return false;
    }

    await this.repo.saveEvent(event);
    return true;
  }

  syncDecodedAccount(account: SyncedAccountInput): Promise<void> {
    return this.repo.upsertSyncedAccount(account);
  }
}
