import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { Agreement } from "@/src/agreementsService/entities/agreement.entity";
import type { ForAgreementsRepo } from "@/src/agreementsService/ports/drivens/ForAgreementsRepo";

@Injectable()
export class AgreementsRepoService implements ForAgreementsRepo {
  constructor(
    @InjectRepository(Agreement)
    private readonly repo: Repository<Agreement>,
  ) {}

  findByPda(pda: string): Promise<Agreement | null> {
    return this.repo.findOne({ where: { pda } });
  }
}
