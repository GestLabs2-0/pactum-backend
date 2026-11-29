import { createZodDto } from "nestjs-zod";
import { z } from "zod";

export const DisputeParamsSchema = z.object({
  agreementPda: z.string().min(32).max(44),
});

export class DisputeParamsDto extends createZodDto(DisputeParamsSchema) {}
export type DisputeParams = z.infer<typeof DisputeParamsSchema>;
