import { createZodDto } from "nestjs-zod";
import { z } from "zod";

export const IndexedEventSchema = z.object({
  signature: z.string().min(1).max(88),
  eventIndex: z.number().int().nonnegative(),
  programId: z.string().min(32).max(44),
  eventName: z.string().min(1).max(64),
  slot: z.string().min(1),
  payload: z.record(z.string(), z.unknown()),
});

export class IndexedEventDto extends createZodDto(IndexedEventSchema) {}
export type IndexedEventInput = z.infer<typeof IndexedEventSchema>;
