import type { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";

export interface MarketplaceListFilter {
  activeOnly?: boolean;
  limit: number;
  offset: number;
}

export interface ForMarketplacesRepo {
  findAll(): Promise<Marketplace[]>;
  findPaginated(
    filter: MarketplaceListFilter,
  ): Promise<[Marketplace[], number]>;
}
