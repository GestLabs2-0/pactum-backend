import type { ForDisputesRepo } from "@/src/disputesService/ports/drivens/ForDisputesRepo";
import type { ForManagingDisputes } from "@/src/disputesService/ports/drivers/ForManagingDisputes";

export class DisputesCore implements ForManagingDisputes {
  constructor(private readonly repo: ForDisputesRepo) {}

  getByPda(pda: string) {
    return this.repo.findByPda(pda);
  }
}
