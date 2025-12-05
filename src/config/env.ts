import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  PORT: z.coerce.number().default(3000),
  HOST: z.string().default('0.0.0.0'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  MAILTRAP_API_TOKEN: z.string().optional(),
  MAILTRAP_INBOX_ID: z.string().optional(),
  MAILTRAP_SENDER_EMAIL: z.string().email().optional(),
  MAILTRAP_SENDER_NAME: z.string().default('Sistema de Agendamento Médico'),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(): Env {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);
    throw new Error('Invalid environment variables');
  }

  return parsed.data;
}

export const env = validateEnv();

