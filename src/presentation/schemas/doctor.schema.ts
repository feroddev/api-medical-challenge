import { z } from 'zod';

export const createDoctorSchema = z.object({
  name: z.string().min(3, 'Name must have at least 3 characters'),
  specialty: z.string().min(3, 'Specialty must have at least 3 characters'),
  consultationFee: z
    .union([
      z.number().positive('Consultation fee must be a positive number'),
      z.string().regex(/^\d+(\.\d{1,2})?$/, 'Invalid consultation fee format'),
    ])
    .transform((val) => (typeof val === 'string' ? parseFloat(val) : val)),
});

export type CreateDoctorInput = z.infer<typeof createDoctorSchema>;

