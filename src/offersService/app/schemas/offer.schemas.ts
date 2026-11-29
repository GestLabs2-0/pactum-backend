import { address } from "@solana/kit";
import { createZodDto } from "nestjs-zod";
import { z } from "zod";

export const OfferMetadataSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  category: z.string().min(1),
  deliverables: z.array(z.string().min(1)),
  tags: z.array(z.string().min(1)),
  imageUrl: z.string().url().optional(),
});

export const CreateOfferDraftSchema = z.object({
  marketplacePda: z.string().min(32).max(44),
  basePrice: z.string().min(1),
  providerBond: z.string().optional(),
  requiredClientBond: z.string().optional(),
  approvalWindowSecs: z.number().int().positive(),
  metadata: OfferMetadataSchema,
});

export const ListOffersQuerySchema = z.object({
  marketplacePda: z.string().refine(
    (val) => {
      try {
        address(val);
        return true;
      } catch {
        return false;
      }
    },
    { message: "Invalid marketplace PDA" },
  ),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  offset: z.coerce.number().int().min(0).default(0),
});

export class CreateOfferDraftDto extends createZodDto(CreateOfferDraftSchema) {}
export type CreateOfferDraftInput = z.infer<typeof CreateOfferDraftSchema>;

export class ListOffersQueryDto extends createZodDto(ListOffersQuerySchema) {}
export type ListOffersQuery = z.infer<typeof ListOffersQuerySchema>;
