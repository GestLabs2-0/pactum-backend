import type { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import type {
  MarketplaceDetail,
  MarketplaceListFilter,
  MarketplaceUserRoles,
} from "@/src/marketplacesService/ports/drivens/ForMarketplacesRepo";

export interface ForManagingMarketplaces {
  listAll(): Promise<Marketplace[]>;
  listPaginated(
    filter: MarketplaceListFilter,
  ): Promise<[Marketplace[], number]>;
  getDetailByPda(pda: string): Promise<MarketplaceDetail>;
  getMyRoles(
    marketplacePda: string,
    privyDid: string,
  ): Promise<MarketplaceUserRoles>;
}
