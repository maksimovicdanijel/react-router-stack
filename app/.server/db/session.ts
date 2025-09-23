import { type Prisma } from '@prisma/client'
import { prisma } from '~/.server/db/client'

export async function createSession(data: Prisma.SessionCreateInput) {
  return prisma.session.create({ data })
}

export async function deleteSession(sessionId: string) {
  await prisma.session.delete({ where: { id: sessionId } })
}

export async function getSessionById(sessionId: string) {
  return prisma.session.findUnique({ where: { id: sessionId } })
}

export async function updateSession(
  sessionId: string,
  data: Prisma.SessionUpdateInput,
) {
  await prisma.session.update({
    where: { id: sessionId },
    data,
  })
}
