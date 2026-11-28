import { NotFoundException } from "@nestjs/common";

import type {
  ActiveOfferSummary,
  ForOffersRepo,
} from "@/src/offersService/ports/drivens/ForOffersRepo";
import type { ForManagingOffers } from "@/src/offersService/ports/drivers/ForManagingOffers";

export class OffersCore implements ForManagingOffers {
  constructor(private readonly repo: ForOffersRepo) {}

  getByPda(pda: string) {
    return this.repo.findByPda(pda);
  }

  async listActiveByMarketplace(
    marketplacePda: string,
    limit: number,
    offset: number,
  ): Promise<[ActiveOfferSummary[], number]> {
    const result = await this.repo.findActiveByMarketplacePda(
      marketplacePda,
      limit,
      offset,
    );
    if (!result.marketplaceExists) {
      throw new NotFoundException("Marketplace not found");
    }
    return [result.items, result.total];
  }
}
