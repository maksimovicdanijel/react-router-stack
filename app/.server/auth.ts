import { type User } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { redirect } from 'react-router'

import { Authenticator } from 'remix-auth'
import { z } from 'zod'
import {
  formStrategy,
  STRATEGY_NAME as FORM_STRATEGY_NAME,
} from '~/.server/auth-strategies/form'
import {
  googleStrategy,
  STRATEGY_NAME as GOOGLE_STRATEGY_NAME,
} from '~/.server/auth-strategies/google'
import { signUpCookie } from '~/.server/cookies'
import { findUserById } from '~/.server/db/user'

import { sessionStorage } from '~/.server/sessions'

export const authenticator = new Authenticator<User | null>()

authenticator.use(formStrategy, FORM_STRATEGY_NAME)
authenticator.use(googleStrategy, GOOGLE_STRATEGY_NAME)

export async function isAuthenticated(request: Request) {
  const user = await auth(request)

  if (!user) {
    throw redirect('/sign-in')
  }

  return user
}

export async function isNotAuthenticated(request: Request) {
  const user = await auth(request)

  if (user) {
    throw redirect('/')
  }
}

export async function auth(request: Request) {
  const session = await sessionStorage.getSession(request.headers.get('cookie'))
  const userId = session.get('userId')

  if (!userId) {
    return null
  }

  const user = await findUserById(userId)

  if (!user) {
    return null
  }

  const organizationAccount = user.organizationAccounts?.[0]

  return {
    user,
    organizationAccount,
  }
}

export async function hashPassword(password: string) {
  const salt = await bcrypt.genSalt(10)
  return await bcrypt.hash(password, salt)
}

export async function redirectWithNewSession({
  redirectTo,
  user,
  request,
  fromSignUpWithInvite = false,
}: {
  redirectTo: string
  user: User
  request: Request
  fromSignUpWithInvite?: boolean
}) {
  const session = await sessionStorage.getSession(request.headers.get('cookie'))

  session.set('userId', user.id)

  session.flash('fromSignUpWithInvite', fromSignUpWithInvite)

  return redirect(redirectTo, {
    headers: { 'Set-Cookie': await sessionStorage.commitSession(session) },
  })
}

export async function parseSignUpCookie(request: Request) {
  const content = await signUpCookie.parse(request.headers.get('Cookie'))

  const schema = z.object({
    email: z.string().email(),
    organizationId: z.string(),
  })

  try {
    return schema.parse(content)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err)

    return null
  }
}
