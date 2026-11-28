import type { ForAgreementsRepo } from "@/src/agreementsService/ports/drivens/ForAgreementsRepo";
import type { ForManagingAgreements } from "@/src/agreementsService/ports/drivers/ForManagingAgreements";

export class AgreementsCore implements ForManagingAgreements {
  constructor(private readonly repo: ForAgreementsRepo) {}

  getByPda(pda: string) {
    return this.repo.findByPda(pda);
  }
}
