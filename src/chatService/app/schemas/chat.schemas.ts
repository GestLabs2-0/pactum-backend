import { createZodDto } from "nestjs-zod";
import { z } from "zod";

export const SendMessageSchema = z.object({
  body: z.string().min(1),
});

export class SendMessageDto extends createZodDto(SendMessageSchema) {}
export type SendMessageInput = z.infer<typeof SendMessageSchema>;
