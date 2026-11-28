import type { Offer } from "@/src/offersService/entities/offer.entity";
import type { ActiveOfferSummary } from "@/src/offersService/ports/drivens/ForOffersRepo";

export interface ForManagingOffers {
  getByPda(pda: string): Promise<Offer | null>;
  listActiveByMarketplace(
    marketplacePda: string,
    limit: number,
    offset: number,
  ): Promise<[ActiveOfferSummary[], number]>;
}
