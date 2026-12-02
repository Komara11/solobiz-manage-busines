import { z } from 'zod';

export const createSaleSchema = z.object({
  projectName: z
    .string()
    .trim()
    .min(2, 'Nama proyek minimal 2 karakter'),
  clientId: z
    .string()
    .min(1, 'Pilih atau tambahkan klien'),
  categoryName: z
    .string()
    .min(1, 'Pilih kategori jasa'),
  serviceId: z.string().optional(),
  agreedPrice: z
    .number()
    .int('Nominal harus bilangan bulat')
    .positive('Harga proyek harus lebih dari Rp0'),
  transactionDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Gunakan format YYYY-MM-DD'),
  deadline: z
    .string()
    .refine(
      (val) => val === '' || /^\d{4}-\d{2}-\d{2}$/.test(val),
      'Gunakan format YYYY-MM-DD'
    ),
  status: z.enum(['Confirmed', 'Not Started', 'In Progress', 'Lead']),
  description: z.string().optional(),
  notes: z.string().optional(),
});

export type CreateSaleFormValues = z.infer<typeof createSaleSchema>;

export const quickClientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama klien wajib diisi'),
  phone: z.string().trim().optional(),
  companyName: z.string().trim().optional(),
});

export type QuickClientFormValues = z.infer<typeof quickClientSchema>;
