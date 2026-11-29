import type { Dispute } from "@/src/disputesService/entities/dispute.entity";

export interface ForDisputesRepo {
  findByPda(pda: string): Promise<Dispute | null>;
}
