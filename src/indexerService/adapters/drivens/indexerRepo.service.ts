import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { IndexedEvent } from "@/src/indexerService/entities/indexedEvent.entity";
import type { ForIndexerRepo } from "@/src/indexerService/ports/drivens/ForIndexerRepo";

@Injectable()
export class IndexerRepoService implements ForIndexerRepo {
  constructor(
    @InjectRepository(IndexedEvent)
    private readonly repo: Repository<IndexedEvent>,
  ) {}

  findLatestByProgram(programId: string): Promise<IndexedEvent | null> {
    return this.repo.findOne({
      where: { programId },
      order: { processedAt: "DESC" },
    });
  }
}
