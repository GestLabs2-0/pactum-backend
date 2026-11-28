import { createZodDto } from "nestjs-zod";
import { z } from "zod";

export const SyncUserSchema = z.object({
  email: z.string().email().optional(),
  name: z.string().min(1).max(120).optional(),
});

export class SyncUserDto extends createZodDto(SyncUserSchema) {}
export type SyncUserInput = z.infer<typeof SyncUserSchema>;
