import { createZodDto } from "nestjs-zod";
import { z } from "zod";

export const CreateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(1),
});

export class CreateReviewDto extends createZodDto(CreateReviewSchema) {}
export type CreateReviewInput = z.infer<typeof CreateReviewSchema>;
