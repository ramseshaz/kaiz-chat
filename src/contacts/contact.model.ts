import { z } from 'zod';

export interface Contact {
  id: number;
  name: string;
  createdAt?: string;
}

export const createContactSchema = z.object({
  name: z.string().trim().min(1, 'El nombre del contacto es obligatorio'),
});

export type CreateContactInput = z.infer<typeof createContactSchema>;
