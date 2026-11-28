import type { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";

export interface MarketplaceDetail {
  marketplace: Marketplace;
  providersCount: number;
  activeOffersCount: number;
}

export interface ForMarketplacesRepo {
  findAll(): Promise<Marketplace[]>;
  findDetailByPda(pda: string): Promise<MarketplaceDetail | null>;
}
