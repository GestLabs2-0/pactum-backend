import { NotFoundException } from "@nestjs/common";

import type { CreateOfferDraftInput } from "@/src/offersService/app/schemas/offer.schemas";
import type {
  ActiveOfferSummary,
  ForOffersRepo,
} from "@/src/offersService/ports/drivens/ForOffersRepo";
import type {
  ForManagingOffers,
  OfferDraftResult,
} from "@/src/offersService/ports/drivers/ForManagingOffers";

export class OffersCore implements ForManagingOffers {
  constructor(private readonly repo: ForOffersRepo) {}

  getByPda(pda: string) {
    return this.repo.findByPda(pda);
  }

  async createDraft(
    privyDid: string,
    input: CreateOfferDraftInput,
  ): Promise<OfferDraftResult> {
    const outcome = await this.repo.createDraft({
      privyDid,
      marketplacePda: input.marketplacePda,
      basePrice: input.basePrice,
      providerBond: input.providerBond,
      requiredClientBond: input.requiredClientBond,
      approvalWindowSecs: input.approvalWindowSecs,
      metadata: input.metadata,
    });

    if (outcome.status === "user_not_found") {
      throw new NotFoundException("User not found");
    }
    if (outcome.status === "marketplace_not_found") {
      throw new NotFoundException("Marketplace not found");
    }
    if (outcome.status === "provider_not_found" || !outcome.offer) {
      throw new NotFoundException("Provider profile not found in marketplace");
    }

    return {
      draftId: outcome.offer.id,
      metadata: outcome.offer.metadata,
      status: outcome.offer.status,
    };
  }

  async listActiveByMarketplace(
    marketplacePda: string,
    limit: number,
    offset: number,
  ): Promise<[ActiveOfferSummary[], number]> {
    const result = await this.repo.findActiveByMarketplacePda(
      marketplacePda,
      limit,
      offset,
    );
    if (!result.marketplaceExists) {
      throw new NotFoundException("Marketplace not found");
    }
    return [result.items, result.total];
  }

  async getDetailByPda(pda: string) {
    const detail = await this.repo.findDetailByPda(pda);
    if (!detail) {
      throw new NotFoundException("Offer not found");
    }
    return detail;
  }
}
