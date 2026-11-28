import type { IndexedEvent } from "@/src/indexerService/entities/indexedEvent.entity";

export interface ForIndexerRepo {
  findLatestByProgram(programId: string): Promise<IndexedEvent | null>;
}
