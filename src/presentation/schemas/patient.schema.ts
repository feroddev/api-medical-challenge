import { z } from 'zod';

export const createPatientSchema = z.object({
  fullName: z.string().min(3, 'Full name must have at least 3 characters'),
  email: z.string().email('Invalid email format'),
  phone: z.string().min(10, 'Phone must have at least 10 characters'),
});

export type CreatePatientInput = z.infer<typeof createPatientSchema>;

