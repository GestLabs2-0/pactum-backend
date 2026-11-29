import type {
  Offer,
  OfferMetadata,
} from "@/src/offersService/entities/offer.entity";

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

export interface ForOffersRepo {
  findByPda(pda: string): Promise<Offer | null>;
  createDraft(data: CreateOfferDraftRecord): Promise<CreateOfferDraftOutcome>;
}
