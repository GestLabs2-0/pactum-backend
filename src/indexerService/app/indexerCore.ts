import type { ForIndexerRepo } from "@/src/indexerService/ports/drivens/ForIndexerRepo";
import type { ForIndexingEvents } from "@/src/indexerService/ports/drivers/ForIndexingEvents";

export class IndexerCore implements ForIndexingEvents {
  constructor(private readonly repo: ForIndexerRepo) {}

  getLatestForProgram(programId: string) {
    return this.repo.findLatestByProgram(programId);
  }
}
