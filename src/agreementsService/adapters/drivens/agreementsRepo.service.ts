import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { Agreement } from "@/src/agreementsService/entities/agreement.entity";
import { DateRangeAgreement } from "@/src/agreementsService/entities/dateRangeAgreement.entity";
import type {
  AgreementDetailLookup,
  AgreementRole,
  AgreementSummary,
  ForAgreementsRepo,
  ListAgreementsOutcome,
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

  async findByUserRole(
    privyDid: string,
    role: AgreementRole,
    limit: number,
    offset: number,
  ): Promise<ListAgreementsOutcome> {
    const user = await this.userRepo.findOne({ where: { privyDid } });
    if (!user) {
      return { userExists: false, items: [], total: 0 };
    }

    const where =
      role === "client"
        ? { marketplaceClient: { userId: user.id } }
        : { marketplaceProvider: { userId: user.id } };

    const [fixedList, dateRangeList] = await Promise.all([
      this.repo.find({
        where,
        relations: {
          offer: true,
          marketplaceClient: true,
          marketplaceProvider: true,
        },
        order: { createdAt: "DESC" },
      }),
      this.dateRangeRepo.find({
        where,
        relations: {
          offer: true,
          marketplaceClient: true,
          marketplaceProvider: true,
        },
        order: { createdAt: "DESC" },
      }),
    ]);

    const combined: AgreementSummary[] = [
      ...fixedList.map((a) => ({
        id: a.id,
        kind: "fixed" as const,
        pda: a.pda,
        vaultPda: a.vaultPda,
        totalAmount: a.totalAmount,
        status: a.status,
        offerTitle: a.offer?.metadata?.title ?? "",
        counterpartyWallet:
          role === "client"
            ? (a.marketplaceProvider?.authority ?? "")
            : (a.marketplaceClient?.authority ?? ""),
        createdAt: a.createdAt,
      })),
      ...dateRangeList.map((a) => ({
        id: a.id,
        kind: "date_range" as const,
        pda: a.pda,
        vaultPda: a.vaultPda,
        totalAmount: a.totalAmount,
        status: a.status,
        offerTitle: a.offer?.metadata?.title ?? "",
        counterpartyWallet:
          role === "client"
            ? (a.marketplaceProvider?.authority ?? "")
            : (a.marketplaceClient?.authority ?? ""),
        createdAt: a.createdAt,
      })),
    ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    return {
      userExists: true,
      items: combined.slice(offset, offset + limit),
      total: combined.length,
    };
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
