import { z } from 'zod'

export const envSchema = z.object({
  DATABASE_URL: z.string(),
  NODE_ENV: z.enum(['development', 'production', 'test']),

  RESEND_API_KEY: z.string(),
  SESSION_SECRET: z.string(),
  SESSION_DURATION: z.coerce
    .number()
    .optional()
    .default(60 * 60 * 24 * 30),

  RESET_PASSWORD_TOKEN_SECRET: z.string(),
  INVITE_TOKEN_SECRET: z.string(),
  RESET_PASSWORD_TOKEN_DURATION: z.coerce
    .number()
    .optional()
    .default(60 * 60 * 24), // 1 day
  GOOGLE_AUTH_CLIENT_ID: z.string(),
  GOOGLE_AUTH_CLIENT_SECRET: z.string(),
  GOOGLE_AUTH_REDIRECT_URI: z.string(),
})

export const env = envSchema.parse(process.env)
