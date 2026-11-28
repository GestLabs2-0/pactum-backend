import type { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";

export interface ForManagingMarketplaces {
  listAll(): Promise<Marketplace[]>;
}
