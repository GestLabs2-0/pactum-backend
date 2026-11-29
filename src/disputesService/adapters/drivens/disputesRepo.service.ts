import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { Dispute } from "@/src/disputesService/entities/dispute.entity";
import type { ForDisputesRepo } from "@/src/disputesService/ports/drivens/ForDisputesRepo";

@Injectable()
export class DisputesRepoService implements ForDisputesRepo {
  constructor(
    @InjectRepository(Dispute)
    private readonly repo: Repository<Dispute>,
  ) {}

  findByPda(pda: string): Promise<Dispute | null> {
    return this.repo.findOne({ where: { pda } });
  }
}
