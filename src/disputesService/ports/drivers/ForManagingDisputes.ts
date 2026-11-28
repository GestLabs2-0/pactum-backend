import type { Dispute } from "@/src/disputesService/entities/dispute.entity";

export interface ForManagingDisputes {
  getByPda(pda: string): Promise<Dispute | null>;
}
