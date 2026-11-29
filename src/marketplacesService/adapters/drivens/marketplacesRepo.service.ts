import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import { MarketplaceClient } from "@/src/marketplacesService/entities/marketplaceClient.entity";
import { MarketplaceProvider } from "@/src/marketplacesService/entities/marketplaceProvider.entity";
import type {
  ForMarketplacesRepo,
  MarketplaceDetail,
  MarketplaceListFilter,
} from "@/src/marketplacesService/ports/drivens/ForMarketplacesRepo";
import { Offer } from "@/src/offersService/entities/offer.entity";
import { User } from "@/src/usersService/entities/user.entity";

@Injectable()
export class MarketplacesRepoService implements ForMarketplacesRepo {
  constructor(
    @InjectRepository(Marketplace)
    private readonly repo: Repository<Marketplace>,
    @InjectRepository(MarketplaceClient)
    private readonly clientRepo: Repository<MarketplaceClient>,
    @InjectRepository(MarketplaceProvider)
    private readonly providerRepo: Repository<MarketplaceProvider>,
    @InjectRepository(Offer)
    private readonly offerRepo: Repository<Offer>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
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

  async findMyRoles(marketplacePda: string, privyDid: string) {
    const [marketplace, user] = await Promise.all([
      this.repo.findOne({ where: { pda: marketplacePda } }),
      this.userRepo.findOne({ where: { privyDid } }),
    ]);

    if (!marketplace) {
      return {
        marketplaceExists: false,
        userExists: Boolean(user),
        roles: { client: null, provider: null },
      };
    }

    if (!user) {
      return {
        marketplaceExists: true,
        userExists: false,
        roles: { client: null, provider: null },
      };
    }

    const [client, provider] = await Promise.all([
      this.clientRepo.findOne({
        where: { marketplaceId: marketplace.id, userId: user.id },
      }),
      this.providerRepo.findOne({
        where: { marketplaceId: marketplace.id, userId: user.id },
      }),
    ]);

    return {
      marketplaceExists: true,
      userExists: true,
      roles: { client, provider },
    };
  }
}
