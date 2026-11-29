import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { Agreement } from "@/src/agreementsService/entities/agreement.entity";
import { ClientReview } from "@/src/reviewsService/entities/clientReview.entity";
import { ProviderReview } from "@/src/reviewsService/entities/providerReview.entity";
import type {
  CreateAgreementReviewOutcome,
  ForReviewsRepo,
} from "@/src/reviewsService/ports/drivens/ForReviewsRepo";
import { User } from "@/src/usersService/entities/user.entity";

@Injectable()
export class ReviewsRepoService implements ForReviewsRepo {
  constructor(
    @InjectRepository(ProviderReview)
    private readonly providerReviewRepo: Repository<ProviderReview>,
    @InjectRepository(ClientReview)
    private readonly clientReviewRepo: Repository<ClientReview>,
    @InjectRepository(Agreement)
    private readonly agreementRepo: Repository<Agreement>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  findProviderReviews(providerId: string): Promise<ProviderReview[]> {
    return this.providerReviewRepo.find({
      where: { marketplaceProviderId: providerId },
    });
  }

  async createAgreementReview(
    agreementPda: string,
    privyDid: string,
    rating: number,
    comment: string,
  ): Promise<CreateAgreementReviewOutcome> {
    const [user, agreement] = await Promise.all([
      this.userRepo.findOne({ where: { privyDid } }),
      this.agreementRepo.findOne({
        where: { pda: agreementPda },
        relations: { marketplaceClient: true, marketplaceProvider: true },
      }),
    ]);

    if (!user) {
      return { status: "user_not_found" };
    }
    if (!agreement) {
      return { status: "agreement_not_found" };
    }

    const isClient = agreement.marketplaceClient?.userId === user.id;
    const isProvider = agreement.marketplaceProvider?.userId === user.id;

    if (!isClient && !isProvider) {
      return { status: "forbidden" };
    }

    if (isClient) {
      if (agreement.clientReviewed) {
        return { status: "already_reviewed" };
      }
      const review = await this.providerReviewRepo.save(
        this.providerReviewRepo.create({
          marketplaceProviderId: agreement.marketplaceProviderId,
          agreementId: agreement.id,
          reviewerWallet: user.walletAddress,
          rating,
          comment,
        }),
      );
      agreement.clientReviewed = true;
      await this.agreementRepo.save(agreement);
      return { status: "ok", review };
    }

    if (agreement.providerReviewed) {
      return { status: "already_reviewed" };
    }
    const review = await this.clientReviewRepo.save(
      this.clientReviewRepo.create({
        marketplaceClientId: agreement.marketplaceClientId,
        agreementId: agreement.id,
        reviewerWallet: user.walletAddress,
        rating,
        comment,
      }),
    );
    agreement.providerReviewed = true;
    await this.agreementRepo.save(agreement);
    return { status: "ok", review };
  }
}
