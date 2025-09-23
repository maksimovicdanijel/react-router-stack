import { type OrganizationAccountRole } from '@prisma/client'
import { hashPassword } from '~/.server/auth'
import { prisma } from '~/.server/db/client'
import { createOrganizationMember } from '~/.server/db/organization-account'
import { connectInviteToOrganizationAccount } from '~/.server/db/organization-invite'
import { createUser } from '~/.server/db/user'

type SignUpData = {
  firstName: string
  lastName: string
  email: string
  password: string
  inviteToken: string
  organizationId: string
  organizationRole: OrganizationAccountRole
}

export async function signUpWithOrgInvite(data: SignUpData) {
  return await prisma.$transaction(async (tx) => {
    const user = await createUser(
      {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: await hashPassword(data.password),
      },
      { client: tx },
    )

    const organizationAccount = await createOrganizationMember(
      {
        organizationId: data.organizationId,
        role: data.organizationRole,
        userId: user.id,
      },
      { client: tx },
    )

    await connectInviteToOrganizationAccount(
      {
        token: data.inviteToken,
        organizationAccountId: organizationAccount.id,
      },
      { client: tx },
    )

    return [user, organizationAccount]
  })
}
