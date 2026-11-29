import type {
  Offer,
  OfferMetadata,
} from "@/src/offersService/entities/offer.entity";
import type { ProviderReview } from "@/src/reviewsService/entities/providerReview.entity";

export interface CreateOfferDraftRecord {
  privyDid: string;
  marketplacePda: string;
  basePrice: string;
  providerBond?: string;
  requiredClientBond?: string;
  approvalWindowSecs: number;
  metadata: OfferMetadata;
}

export interface CreateOfferDraftOutcome {
  status:
    | "ok"
    | "user_not_found"
    | "marketplace_not_found"
    | "provider_not_found";
  offer?: Offer;
}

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

export interface OfferDetail {
  offer: Offer;
  recentReviews: ProviderReview[];
}

export interface ForOffersRepo {
  findByPda(pda: string): Promise<Offer | null>;
  createDraft(data: CreateOfferDraftRecord): Promise<CreateOfferDraftOutcome>;
  findActiveByMarketplacePda(
    marketplacePda: string,
    limit: number,
    offset: number,
  ): Promise<ListActiveOffersOutcome>;
  findDetailByPda(pda: string): Promise<OfferDetail | null>;
}
