import type { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import type { MarketplaceUserRoles } from "@/src/marketplacesService/ports/drivens/ForMarketplacesRepo";

export interface ForManagingMarketplaces {
  listAll(): Promise<Marketplace[]>;
  getMyRoles(
    marketplacePda: string,
    privyDid: string,
  ): Promise<MarketplaceUserRoles>;
}
