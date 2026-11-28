import { createZodDto } from "nestjs-zod";
import { z } from "zod";

export const MarketplaceQuerySchema = z.object({
  activeOnly: z.coerce.boolean().optional(),
});

export class MarketplaceQueryDto extends createZodDto(MarketplaceQuerySchema) {}
export type MarketplaceQuery = z.infer<typeof MarketplaceQuerySchema>;
