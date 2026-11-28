import { NotFoundException } from "@nestjs/common";

import type { ForOffersRepo } from "@/src/offersService/ports/drivens/ForOffersRepo";
import type { ForManagingOffers } from "@/src/offersService/ports/drivers/ForManagingOffers";

export class OffersCore implements ForManagingOffers {
  constructor(private readonly repo: ForOffersRepo) {}

  getByPda(pda: string) {
    return this.repo.findByPda(pda);
  }

  async getDetailByPda(pda: string) {
    const detail = await this.repo.findDetailByPda(pda);
    if (!detail) {
      throw new NotFoundException("Offer not found");
    }
    return detail;
  }
}
