import { type IdentityProvider } from '@prisma/client'
import { prisma } from '~/.server/db/client'

export async function hasIdentityProvider(
  userId: string,
  provider: IdentityProvider,
) {
  const identity = await prisma.identity.findUnique({
    where: {
      userId_provider: {
        userId,
        provider,
      },
    },
  })

  return Boolean(identity)
}

export async function upsertIdentity(
  userId: string,
  provider: IdentityProvider,
  providerId: string,
) {
  await prisma.identity.upsert({
    where: {
      userId_provider: {
        userId,
        provider,
      },
    },
    update: {
      providerId,
    },
    create: {
      userId,
      provider,
      providerId,
    },
  })
}
