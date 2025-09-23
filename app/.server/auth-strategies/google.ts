import { GoogleStrategy } from '@curvenote/remix-auth-google'
import { IdentityProvider } from '@prisma/client'
import { upsertIdentity } from '~/.server/db/identity'
import { findUserByEmail, updateUser } from '~/.server/db/user'
import { env } from '~/.server/env'

export const googleStrategy = new GoogleStrategy(
  {
    clientId: env.GOOGLE_AUTH_CLIENT_ID,
    clientSecret: env.GOOGLE_AUTH_CLIENT_SECRET,
    redirectURI: env.GOOGLE_AUTH_REDIRECT_URI,
  },
  async ({ tokens }) => {
    const profile = await GoogleStrategy.userProfile(tokens.accessToken())

    let user = await findUserByEmail(profile.emails[0].value)

    if (!user) {
      return null
    }

    if (!user.avatar) {
      user = await updateUser(user.id, { avatar: profile.photos[0].value })
    }

    await upsertIdentity(user.id, IdentityProvider.google, profile.id)

    return user
  },
)

export const STRATEGY_NAME = 'google'
