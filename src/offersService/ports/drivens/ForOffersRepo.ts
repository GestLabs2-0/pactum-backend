import type { Offer } from "@/src/offersService/entities/offer.entity";

export interface ActiveOfferSummary {
  id: string;
  pda: string | null;
  offerId: number | null;
  pricingType: string;
  basePrice: string;
  providerBond: string;
  requiredClientBond: string;
  approvalWindowSecs: string;
  juryFee: string;
  metadata: Offer["metadata"];
  status: Offer["status"];
  provider: {
    id: string;
    authority: string;
    completedAgreements: number;
    ratingAvg: number;
  };
}

export interface ListActiveOffersOutcome {
  marketplaceExists: boolean;
  items: ActiveOfferSummary[];
  total: number;
}

export interface ForOffersRepo {
  findByPda(pda: string): Promise<Offer | null>;
  findActiveByMarketplacePda(
    marketplacePda: string,
    limit: number,
    offset: number,
  ): Promise<ListActiveOffersOutcome>;
}
