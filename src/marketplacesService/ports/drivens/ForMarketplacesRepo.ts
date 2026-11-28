import type { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import type { MarketplaceClient } from "@/src/marketplacesService/entities/marketplaceClient.entity";
import type { MarketplaceProvider } from "@/src/marketplacesService/entities/marketplaceProvider.entity";

export interface MarketplaceUserRoles {
  client: MarketplaceClient | null;
  provider: MarketplaceProvider | null;
}

export interface ForMarketplacesRepo {
  findAll(): Promise<Marketplace[]>;
  findMyRoles(
    marketplacePda: string,
    privyDid: string,
  ): Promise<{
    marketplaceExists: boolean;
    userExists: boolean;
    roles: MarketplaceUserRoles;
  }>;
}
