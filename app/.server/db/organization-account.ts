import { type OrganizationAccountRole, type Prisma } from '@prisma/client'
import { type EntityFunctionOptions, prisma } from '~/.server/db/client'

export function getOrganizationMembers(organizationId: string) {
  return prisma.organizationAccount.findMany({
    where: {
      organizationId,
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          avatar: true,
        },
      },
    },
  })
}

export async function createOrganizationMember(
  data: {
    organizationId: string
    userId: string
    role: OrganizationAccountRole
    invitedById?: string
  },
  options?: EntityFunctionOptions,
) {
  const client = options?.client ?? prisma

  return client.organizationAccount.create({ data })
}

export async function removeOrganizationMember(
  memberId: string,
  options?: EntityFunctionOptions,
) {
  const client = options?.client ?? prisma

  return client.organizationAccount.delete({
    where: { id: memberId },
  })
}

export async function updateOrganizationMemberRole(
  memberId: string,
  role: OrganizationAccountRole,
  options?: EntityFunctionOptions,
) {
  const client = options?.client ?? prisma

  return client.organizationAccount.update({
    where: { id: memberId },
    data: { role },
  })
}

export async function getOrganizationMemberById(memberId: string) {
  return prisma.organizationAccount.findUnique({
    where: { id: memberId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          avatar: true,
        },
      },
    },
  })
}
