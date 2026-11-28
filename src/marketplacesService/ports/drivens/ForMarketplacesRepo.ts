import type { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";

export interface ForMarketplacesRepo {
  findAll(): Promise<Marketplace[]>;
}
