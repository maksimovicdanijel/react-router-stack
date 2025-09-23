import { createSessionStorage } from 'react-router'
import invariant from 'tiny-invariant'
import {
  createSession,
  deleteSession,
  getSessionById,
  updateSession,
} from '~/.server/db/session'
import { env } from '~/.server/env'

type SessionData = {
  userId: string
}

type SessionFlashData = {
  error: string
  fromSignUpWithInvite?: boolean
}

export const sessionStorage = createSessionStorage<
  SessionData,
  SessionFlashData
>({
  cookie: {
    name: '__session',
    httpOnly: true,
    maxAge: env.SESSION_DURATION,
    path: '/',
    sameSite: 'lax',
    secrets: [env.SESSION_SECRET],
    secure: true,
  },
  async createData(data, expires) {
    invariant(data.userId, 'User ID is required')

    const session = await createSession({
      user: {
        connect: {
          id: data.userId,
        },
      },
      expires: expires?.toISOString() ?? new Date().toISOString(),
    })

    return session.id
  },
  async readData(id) {
    return getSessionById(id)
  },
  async updateData(id, data, expires) {
    await updateSession(id, {
      expires: expires?.toISOString() ?? new Date().toISOString(),
      user: { connect: { id: data.userId } },
    })
  },
  async deleteData(id) {
    const session = await getSessionById(id)

    if (!session) {
      return
    }

    await deleteSession(id)
  },
})

export async function getDestroySessionHeaders(request: Request) {
  const session = await sessionStorage.getSession(request.headers.get('cookie'))

  if (!session.id) {
    return null
  }

  return {
    'Set-Cookie': await sessionStorage.destroySession(session),
  }
}
