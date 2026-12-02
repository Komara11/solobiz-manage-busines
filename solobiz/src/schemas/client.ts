import { z } from 'zod';

export const createClientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama klien minimal 2 karakter'),
  phone: z.string().trim().optional(),
  email: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      'Format email tidak valid'
    ),
  companyName: z.string().trim().optional(),
  address: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});

export type CreateClientFormValues = z.infer<typeof createClientSchema>;
