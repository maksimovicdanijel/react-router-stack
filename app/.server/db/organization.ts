import { prisma } from '~/.server/db/client'

/**
 * Find organization by ID
 */
export async function findOrganizationById(organizationId: string) {
  return prisma.organization.findUnique({
    where: { id: organizationId },
  })
}
