import type { Offer } from "@/src/offersService/entities/offer.entity";

export interface ForOffersRepo {
  findByPda(pda: string): Promise<Offer | null>;
}
