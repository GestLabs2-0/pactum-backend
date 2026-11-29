import { Column, Entity, Index } from "typeorm";

import { BaseEntity } from "@/shared/entities/base.entity";

@Entity("indexed_events")
@Index(["signature", "eventIndex"], { unique: true })
export class IndexedEvent extends BaseEntity {
  @Column({ type: "varchar", length: 88 })
  signature!: string;

  @Column({ type: "integer", name: "event_index" })
  eventIndex!: number;

  @Column({ type: "varchar", length: 44, name: "program_id" })
  programId!: string;

  @Column({ type: "varchar", length: 64, name: "event_name" })
  eventName!: string;

  @Column({ type: "bigint" })
  slot!: string;

  @Column({ type: "jsonb" })
  payload!: Record<string, unknown>;

  @Column({ type: "timestamptz", name: "processed_at" })
  processedAt!: Date;
}
