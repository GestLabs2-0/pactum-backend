import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import type { IndexedEventInput } from "@/src/indexerService/app/schemas/indexer.schemas";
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

  async existsSignatureEvent(
    signature: string,
    eventIndex: number,
  ): Promise<boolean> {
    const count = await this.repo.count({ where: { signature, eventIndex } });
    return count > 0;
  }

  saveEvent(event: IndexedEventInput): Promise<IndexedEvent> {
    const entity = this.repo.create({
      signature: event.signature,
      eventIndex: event.eventIndex,
      programId: event.programId,
      eventName: event.eventName,
      slot: event.slot,
      payload: event.payload,
      processedAt: new Date(),
    });
    return this.repo.save(entity);
  }
}
