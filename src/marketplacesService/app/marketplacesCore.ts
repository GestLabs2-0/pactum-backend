import { NotFoundException } from "@nestjs/common";

import type {
  ForMarketplacesRepo,
  MarketplaceListFilter,
} from "@/src/marketplacesService/ports/drivens/ForMarketplacesRepo";
import type { ForManagingMarketplaces } from "@/src/marketplacesService/ports/drivers/ForManagingMarketplaces";

export class MarketplacesCore implements ForManagingMarketplaces {
  constructor(private readonly repo: ForMarketplacesRepo) {}

  listAll() {
    return this.repo.findAll();
  }

  listPaginated(filter: MarketplaceListFilter) {
    return this.repo.findPaginated(filter);
  }

  async getDetailByPda(pda: string) {
    const detail = await this.repo.findDetailByPda(pda);
    if (!detail) {
      throw new NotFoundException("Marketplace not found");
    }
    return detail;
  }
}
