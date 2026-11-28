import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { Agreement } from "@/src/agreementsService/entities/agreement.entity";
import { DateRangeAgreement } from "@/src/agreementsService/entities/dateRangeAgreement.entity";
import type {
  AgreementDetailLookup,
  ForAgreementsRepo,
} from "@/src/agreementsService/ports/drivens/ForAgreementsRepo";
import { User } from "@/src/usersService/entities/user.entity";

@Injectable()
export class AgreementsRepoService implements ForAgreementsRepo {
  constructor(
    @InjectRepository(Agreement)
    private readonly repo: Repository<Agreement>,
    @InjectRepository(DateRangeAgreement)
    private readonly dateRangeRepo: Repository<DateRangeAgreement>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  findByPda(pda: string): Promise<Agreement | null> {
    return this.repo.findOne({ where: { pda } });
  }

  async findDetailByPdaForUser(
    pda: string,
    privyDid: string,
  ): Promise<AgreementDetailLookup> {
    const user = await this.userRepo.findOne({ where: { privyDid } });
    if (!user) {
      return { userExists: false, isParticipant: false, agreement: null };
    }

    const fixed = await this.repo.findOne({
      where: { pda },
      relations: {
        offer: true,
        marketplaceClient: true,
        marketplaceProvider: true,
      },
    });
    if (fixed) {
      const isParticipant =
        fixed.marketplaceClient?.userId === user.id ||
        fixed.marketplaceProvider?.userId === user.id;
      return {
        userExists: true,
        isParticipant,
        agreement: { kind: "fixed", ...fixed },
      };
    }

    const dateRange = await this.dateRangeRepo.findOne({
      where: { pda },
      relations: {
        offer: true,
        marketplaceClient: true,
        marketplaceProvider: true,
      },
    });
    if (dateRange) {
      const isParticipant =
        dateRange.marketplaceClient?.userId === user.id ||
        dateRange.marketplaceProvider?.userId === user.id;
      return {
        userExists: true,
        isParticipant,
        agreement: { kind: "date_range", ...dateRange },
      };
    }

    return { userExists: true, isParticipant: false, agreement: null };
  }
}
