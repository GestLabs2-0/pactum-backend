import { createZodDto } from "nestjs-zod";
import { z } from "zod";

export const SubmitDeliverableSchema = z.object({
  summary: z.string().min(1),
  url: z.string().url().optional(),
});

export const ListAgreementsQuerySchema = z.object({
  role: z.enum(["client", "provider"]),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  offset: z.coerce.number().int().min(0).default(0),
});

export class SubmitDeliverableDto extends createZodDto(
  SubmitDeliverableSchema,
) {}
export type SubmitDeliverableInput = z.infer<typeof SubmitDeliverableSchema>;

export class ListAgreementsQueryDto extends createZodDto(
  ListAgreementsQuerySchema,
) {}
export type ListAgreementsQuery = z.infer<typeof ListAgreementsQuerySchema>;
