import bcrypt from 'bcryptjs'
import { FormStrategy } from 'remix-auth-form'
import { findUserByEmail } from '~/.server/db/user'

export const formStrategy = new FormStrategy(async ({ form }) => {
  let email = form.get('email')
  let password = form.get('password')

  const user = await findUserByEmail(email as string)

  if (!user) {
    return null
  }

  const passwordMatches = await bcrypt.compare(
    password as string,
    user.password,
  )

  if (!passwordMatches) {
    return null
  }

  return user
})

export const STRATEGY_NAME = 'user-pass'
