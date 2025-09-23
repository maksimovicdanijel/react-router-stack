import { type OrganizationAccountRole, InviteStatus } from '@prisma/client'
import jwt from 'jsonwebtoken'
import { type EntityFunctionOptions, prisma } from '~/.server/db/client'
import { env } from '~/.server/env'

interface InviteTokenPayload {
  email: string
  organizationId: string
  role: OrganizationAccountRole
  invitedById: string
}

export async function createOrganizationInvite({
  email,
  organizationId,
  role,
  invitedById,
}: InviteTokenPayload) {
  const token = jwt.sign(
    {
      email,
      organizationId,
      role,
      invitedById,
    },
    env.INVITE_TOKEN_SECRET,
    { expiresIn: '7d' },
  )

  const invite = await prisma.organizationInvite.create({
    data: {
      email,
      organizationId,
      token,
      status: 'pending',
    },
  })

  return invite
}

export async function verifyInviteToken(
  token: string,
): Promise<InviteTokenPayload> {
  try {
    const payload = jwt.verify(
      token,
      env.INVITE_TOKEN_SECRET,
    ) as InviteTokenPayload
    return payload
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(error)
    throw new Error('Invalid or expired invitation token')
  }
}

export function getActiveInvitesForOrganization(organizationId: string) {
  return prisma.organizationInvite.findMany({
    where: { organizationId, status: { notIn: [InviteStatus.accepted] } },
  })
}

export async function updateInvitationStatus(
  token: string,
  status: InviteStatus,
  options?: EntityFunctionOptions,
) {
  const client = options?.client ?? prisma

  try {
    // Find the invitation by token
    const invitation = await client.organizationInvite.findUnique({
      where: { token },
    })

    if (!invitation) {
      throw new Error('Invitation not found')
    }

    // Update the invitation status
    return client.organizationInvite.update({
      where: { id: invitation.id },
      data: { status },
    })
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error updating invitation status:', error)
    throw new Error('Failed to update invitation status')
  }
}

export async function acceptInvitation(
  token: string,
  options?: EntityFunctionOptions,
) {
  return updateInvitationStatus(token, InviteStatus.accepted, options)
}

export async function declineInvitation(token: string) {
  return updateInvitationStatus(token, InviteStatus.declined)
}

export async function deleteInvitation(inviteId: string) {
  return prisma.organizationInvite.delete({
    where: { id: inviteId },
  })
}

export async function getOrganizationInviteByEmail(
  email: string,
  organizationId: string,
) {
  return prisma.organizationInvite.findUnique({
    where: { organizationId_email: { email, organizationId } },
  })
}

export async function acceptInvitationForExistingUser(
  token: string,
  userId: string,
  options?: EntityFunctionOptions,
) {
  const client = options?.client ?? prisma

  const payload = await verifyInviteToken(token)

  const organizationAccount = await client.organizationAccount.create({
    data: {
      organizationId: payload.organizationId,
      userId: userId,
      role: payload.role,
      invitedById: payload.invitedById,
    },
  })

  await connectInviteToOrganizationAccount(
    {
      token,
      organizationAccountId: organizationAccount.id,
    },
    { client },
  )

  return organizationAccount
}

export async function connectInviteToOrganizationAccount(
  data: {
    token: string
    organizationAccountId: string
  },
  options?: EntityFunctionOptions,
) {
  const client = options?.client ?? prisma

  return client.organizationInvite.update({
    where: {
      token: data.token,
    },
    data: {
      status: 'accepted',
      organizationAccountId: data.organizationAccountId,
    },
  })
}
