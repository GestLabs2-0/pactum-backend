import type { IndexedEvent } from "@/src/indexerService/entities/indexedEvent.entity";

export interface ForIndexingEvents {
  getLatestForProgram(programId: string): Promise<IndexedEvent | null>;
}
