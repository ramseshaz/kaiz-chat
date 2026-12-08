import { z } from 'zod';

export interface User {
  id: number;
  username: string;
  createdAt?: string;
}

export const userCredentialsSchema = z.object({
  username: z.string().trim().min(3, 'El usuario debe tener al menos 3 caracteres'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

export type UserCredentialsInput = z.infer<typeof userCredentialsSchema>;
