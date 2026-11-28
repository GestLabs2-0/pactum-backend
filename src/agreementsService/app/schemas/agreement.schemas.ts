import { createZodDto } from "nestjs-zod";
import { z } from "zod";

export const SubmitDeliverableSchema = z.object({
  summary: z.string().min(1),
  url: z.string().url().optional(),
});

export class SubmitDeliverableDto extends createZodDto(
  SubmitDeliverableSchema,
) {}
export type SubmitDeliverableInput = z.infer<typeof SubmitDeliverableSchema>;
