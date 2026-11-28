import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { Offer } from "@/src/offersService/entities/offer.entity";
import type { ForOffersRepo } from "@/src/offersService/ports/drivens/ForOffersRepo";

@Injectable()
export class OffersRepoService implements ForOffersRepo {
  constructor(
    @InjectRepository(Offer)
    private readonly repo: Repository<Offer>,
  ) {}

  findByPda(pda: string): Promise<Offer | null> {
    return this.repo.findOne({ where: { pda } });
  }
}
