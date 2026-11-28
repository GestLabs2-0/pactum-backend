import type { Offer } from "@/src/offersService/entities/offer.entity";
import type { ProviderReview } from "@/src/reviewsService/entities/providerReview.entity";

export interface OfferDetail {
  offer: Offer;
  recentReviews: ProviderReview[];
}

export interface ForOffersRepo {
  findByPda(pda: string): Promise<Offer | null>;
  findDetailByPda(pda: string): Promise<OfferDetail | null>;
}
