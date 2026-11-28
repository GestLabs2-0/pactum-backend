import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import type { ForMarketplacesRepo } from "@/src/marketplacesService/ports/drivens/ForMarketplacesRepo";

@Injectable()
export class MarketplacesRepoService implements ForMarketplacesRepo {
  constructor(
    @InjectRepository(Marketplace)
    private readonly repo: Repository<Marketplace>,
  ) {}

  findAll(): Promise<Marketplace[]> {
    return this.repo.find();
  }
}
