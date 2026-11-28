import { createZodDto } from "nestjs-zod";
import { z } from "zod";

export const MarketplaceQuerySchema = z.object({
  activeOnly: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  offset: z.coerce.number().int().min(0).default(0),
});

export class MarketplaceQueryDto extends createZodDto(MarketplaceQuerySchema) {}
export type MarketplaceQuery = z.infer<typeof MarketplaceQuerySchema>;
