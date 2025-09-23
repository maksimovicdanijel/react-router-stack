import jwt from 'jsonwebtoken'
import { env } from '~/.server/env'

export function generateResetPasswordToken(userId: string) {
  const token = jwt.sign({ userId }, env.RESET_PASSWORD_TOKEN_SECRET, {
    expiresIn: env.RESET_PASSWORD_TOKEN_DURATION,
  })

  return token
}

export function verifyResetPasswordToken(token: string) {
  return jwt.verify(token, env.RESET_PASSWORD_TOKEN_SECRET)
}
