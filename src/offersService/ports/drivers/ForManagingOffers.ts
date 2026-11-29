import type { CreateOfferDraftInput } from "@/src/offersService/app/schemas/offer.schemas";
import type {
  Offer,
  OfferMetadata,
  OfferStatus,
} from "@/src/offersService/entities/offer.entity";
import type { ActiveOfferSummary } from "@/src/offersService/ports/drivens/ForOffersRepo";

export interface OfferDraftResult {
  draftId: string;
  metadata: OfferMetadata;
  status: OfferStatus;
}

export interface ForManagingOffers {
  getByPda(pda: string): Promise<Offer | null>;
  createDraft(
    privyDid: string,
    input: CreateOfferDraftInput,
  ): Promise<OfferDraftResult>;
  listActiveByMarketplace(
    marketplacePda: string,
    limit: number,
    offset: number,
  ): Promise<[ActiveOfferSummary[], number]>;
}
