import type { Offer } from "@/src/offersService/entities/offer.entity";
import type { OfferDetail } from "@/src/offersService/ports/drivens/ForOffersRepo";

export interface ForManagingOffers {
  getByPda(pda: string): Promise<Offer | null>;
  getDetailByPda(pda: string): Promise<OfferDetail>;
}
