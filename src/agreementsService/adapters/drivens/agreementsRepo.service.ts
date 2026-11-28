import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import {
  Agreement,
  type DeliverableNote,
} from "@/src/agreementsService/entities/agreement.entity";
import type {
  ForAgreementsRepo,
  SaveDeliverableOutcome,
} from "@/src/agreementsService/ports/drivens/ForAgreementsRepo";
import { User } from "@/src/usersService/entities/user.entity";

@Injectable()
export class AgreementsRepoService implements ForAgreementsRepo {
  constructor(
    @InjectRepository(Agreement)
    private readonly repo: Repository<Agreement>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  findByPda(pda: string): Promise<Agreement | null> {
    return this.repo.findOne({ where: { pda } });
  }

  async saveDeliverable(
    pda: string,
    privyDid: string,
    deliverableHash: string,
    deliverableNote: DeliverableNote,
  ): Promise<SaveDeliverableOutcome> {
    const [user, agreement] = await Promise.all([
      this.userRepo.findOne({ where: { privyDid } }),
      this.repo.findOne({
        where: { pda },
        relations: { marketplaceProvider: true },
      }),
    ]);

    if (!user) {
      return { status: "user_not_found" };
    }
    if (!agreement) {
      return { status: "agreement_not_found" };
    }
    if (agreement.marketplaceProvider?.userId !== user.id) {
      return { status: "forbidden" };
    }

    agreement.deliverableHash = deliverableHash;
    agreement.deliverableNote = deliverableNote;
    const saved = await this.repo.save(agreement);
    return { status: "ok", agreement: saved };
  }
}
