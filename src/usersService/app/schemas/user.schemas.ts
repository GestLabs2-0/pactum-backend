import { address } from "@solana/kit";
import { createZodDto } from "nestjs-zod";
import { z } from "zod";

export const SyncUserSchema = z.object({
  email: z.string().email().optional(),
  name: z.string().min(1).max(120).optional(),
  walletAddress: z
    .string()
    .refine(
      (val) => {
        try {
          address(val);
          return true;
        } catch {
          return false;
        }
      },
      { message: "Invalid Solana wallet address" },
    )
    .optional(),
});

export class SyncUserDto extends createZodDto(SyncUserSchema) {}
export type SyncUserInput = z.infer<typeof SyncUserSchema>;

export const IssueSasAttestationSchema = z
  .object({
    documentId: z.string().min(1).max(128).optional(),
    kycLevel: z.number().int().min(0).max(255).optional(),
    expiry: z.number().int().nonnegative().optional(),
  })
  .optional()
  .default({});

export class IssueSasAttestationDto extends createZodDto(
  IssueSasAttestationSchema,
) {}
export type IssueSasAttestationInput = z.infer<
  typeof IssueSasAttestationSchema
>;
