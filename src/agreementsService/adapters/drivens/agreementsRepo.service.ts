import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { Agreement } from "@/src/agreementsService/entities/agreement.entity";
import { DateRangeAgreement } from "@/src/agreementsService/entities/dateRangeAgreement.entity";
import type {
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
}
