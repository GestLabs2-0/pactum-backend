import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import { MarketplaceProvider } from "@/src/marketplacesService/entities/marketplaceProvider.entity";
import type {
  ForMarketplacesRepo,
  MarketplaceDetail,
  MarketplaceListFilter,
} from "@/src/marketplacesService/ports/drivens/ForMarketplacesRepo";
import { Offer } from "@/src/offersService/entities/offer.entity";

@Injectable()
export class MarketplacesRepoService implements ForMarketplacesRepo {
  constructor(
    @InjectRepository(Marketplace)
    private readonly repo: Repository<Marketplace>,
    @InjectRepository(MarketplaceProvider)
    private readonly providerRepo: Repository<MarketplaceProvider>,
    @InjectRepository(Offer)
    private readonly offerRepo: Repository<Offer>,
  ) {}

  findAll(): Promise<Marketplace[]> {
    return this.repo.find();
  }

  findPaginated(
    filter: MarketplaceListFilter,
  ): Promise<[Marketplace[], number]> {
    return this.repo.findAndCount({
      where:
        filter.activeOnly !== undefined
          ? { isActive: filter.activeOnly }
          : undefined,
      take: filter.limit,
      skip: filter.offset,
      order: { createdAt: "DESC" },
    });
  }

  async findDetailByPda(pda: string): Promise<MarketplaceDetail | null> {
    const marketplace = await this.repo.findOne({ where: { pda } });
    if (!marketplace) {
      return null;
    }

    const [providersCount, activeOffersCount] = await Promise.all([
      this.providerRepo.count({ where: { marketplaceId: marketplace.id } }),
      this.offerRepo.count({
        where: { marketplaceId: marketplace.id, status: "Active" },
      }),
    ]);

    return {
      marketplace,
      providersCount,
      activeOffersCount,
    };
  }
}
