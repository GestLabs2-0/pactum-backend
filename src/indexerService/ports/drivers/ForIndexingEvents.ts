import type {
  IndexedEventInput,
  SyncedAccountInput,
} from "@/src/indexerService/app/schemas/indexer.schemas";
import type { IndexedEvent } from "@/src/indexerService/entities/indexedEvent.entity";

export interface ForIndexingEvents {
  getLatestForProgram(programId: string): Promise<IndexedEvent | null>;
  recordEventIfNew(event: IndexedEventInput): Promise<boolean>;
  syncDecodedAccount(account: SyncedAccountInput): Promise<void>;
}
