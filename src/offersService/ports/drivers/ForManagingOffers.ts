import type { Offer } from "@/src/offersService/entities/offer.entity";

export interface ForManagingOffers {
  getByPda(pda: string): Promise<Offer | null>;
}
