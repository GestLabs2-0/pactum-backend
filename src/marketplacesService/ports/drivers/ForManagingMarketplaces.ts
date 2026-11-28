import type { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import type { MarketplaceDetail } from "@/src/marketplacesService/ports/drivens/ForMarketplacesRepo";

export interface ForManagingMarketplaces {
  listAll(): Promise<Marketplace[]>;
  getDetailByPda(pda: string): Promise<MarketplaceDetail>;
}
