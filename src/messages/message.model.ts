import { z } from 'zod';

export interface Message {
  id: number;
  body: string;
  senderId?: number;
  recipientId?: number;
  createdAt?: string;
}

export const createMessageSchema = z.object({
  body: z.string().trim().min(1, 'El mensaje no puede estar vacío'),
  senderId: z.number().int().positive().optional(),
  recipientId: z.number().int().positive().optional(),
});

export type CreateMessageInput = z.infer<typeof createMessageSchema>;
