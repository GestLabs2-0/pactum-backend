import type {
  IndexedEventInput,
  SyncedAccountInput,
} from "@/src/indexerService/app/schemas/indexer.schemas";
import type { IndexedEvent } from "@/src/indexerService/entities/indexedEvent.entity";

export interface ForIndexerRepo {
  findLatestByProgram(programId: string): Promise<IndexedEvent | null>;
  existsSignatureEvent(signature: string, eventIndex: number): Promise<boolean>;
  saveEvent(event: IndexedEventInput): Promise<IndexedEvent>;
  upsertSyncedAccount(account: SyncedAccountInput): Promise<void>;
}
