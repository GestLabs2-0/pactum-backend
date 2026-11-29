import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import { MarketplaceProvider } from "@/src/marketplacesService/entities/marketplaceProvider.entity";
import { Offer } from "@/src/offersService/entities/offer.entity";
import type {
  CreateOfferDraftOutcome,
  CreateOfferDraftRecord,
  ForOffersRepo,
} from "@/src/offersService/ports/drivens/ForOffersRepo";
import { User } from "@/src/usersService/entities/user.entity";

@Injectable()
export class OffersRepoService implements ForOffersRepo {
  constructor(
    @InjectRepository(Offer)
    private readonly repo: Repository<Offer>,
    @InjectRepository(Marketplace)
    private readonly marketplaceRepo: Repository<Marketplace>,
    @InjectRepository(MarketplaceProvider)
    private readonly providerRepo: Repository<MarketplaceProvider>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  findByPda(pda: string): Promise<Offer | null> {
    return this.repo.findOne({ where: { pda } });
  }

  async createDraft(
    data: CreateOfferDraftRecord,
  ): Promise<CreateOfferDraftOutcome> {
    const [user, marketplace] = await Promise.all([
      this.userRepo.findOne({ where: { privyDid: data.privyDid } }),
      this.marketplaceRepo.findOne({ where: { pda: data.marketplacePda } }),
    ]);

    if (!user) {
      return { status: "user_not_found" };
    }
    if (!marketplace) {
      return { status: "marketplace_not_found" };
    }

    const provider = await this.providerRepo.findOne({
      where: { marketplaceId: marketplace.id, userId: user.id },
    });
    if (!provider) {
      return { status: "provider_not_found" };
    }

    const entity = this.repo.create({
      marketplaceId: marketplace.id,
      marketplaceProviderId: provider.id,
      offerId: null,
      pda: null,
      pricingType: "Fixed",
      basePrice: data.basePrice,
      providerBond: data.providerBond ?? "0",
      requiredClientBond: data.requiredClientBond ?? "0",
      approvalWindowSecs: String(data.approvalWindowSecs),
      juryFee: marketplace.minJuryFee ?? "0",
      metadata: data.metadata,
      status: "Draft",
    });

    const offer = await this.repo.save(entity);
    return { status: "ok", offer };
  }
}
