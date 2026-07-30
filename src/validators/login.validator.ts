// validators/login.validator.ts
import { z } from 'zod';

export const loginSchema = z.object({
  role: z.enum(['teacher', 'student'], {
    message: 'Veuillez sélectionner un rôle valide',
  }),
  username: z
    .string()
    .min(1, 'Le nom d’utilisateur est requis')
    .max(50, 'Nom d’utilisateur trop long'),
  code: z
    .string()
    .min(1, 'Le code d’accès est requis')
    .max(50, 'Code d’accès trop long'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;