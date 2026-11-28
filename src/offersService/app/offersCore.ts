import type { ForOffersRepo } from "@/src/offersService/ports/drivens/ForOffersRepo";
import type { ForManagingOffers } from "@/src/offersService/ports/drivers/ForManagingOffers";

export class OffersCore implements ForManagingOffers {
  constructor(private readonly repo: ForOffersRepo) {}

  getByPda(pda: string) {
    return this.repo.findByPda(pda);
  }
}
