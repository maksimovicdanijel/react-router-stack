import { randomUUID } from 'node:crypto'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  await prisma.$transaction(async (tx) => {
    const usersWithoutIdentity = await tx.user.findMany({
      where: {
        identity: {
          none: {},
        },
      },
    })

    for (const user of usersWithoutIdentity) {
      await tx.identity.create({
        data: {
          provider: 'email',
          providerId: randomUUID(),
          userId: user.id,
        },
      })
    }
  })
}

main()
  .catch(async (e) => {
    // eslint-disable-next-line no-console
    console.error(e)
    process.exit(1)
  })
  .finally(async () => await prisma.$disconnect())
