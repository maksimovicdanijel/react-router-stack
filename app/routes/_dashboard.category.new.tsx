import { type ActionFunctionArgs } from 'react-router'
import invariant from 'tiny-invariant'
import { isAuthenticated } from '~/.server/auth'
import { prisma } from '~/.server/db/client'

export async function action(args: ActionFunctionArgs) {
  const authData = await isAuthenticated(args.request)

  const formData = await args.request.formData()
  const data = Object.fromEntries(formData)

  invariant(data.name, 'Name for the category should be provided')

  await prisma.category.create({
    data: {
      name: String(data.name),
      organizationId: authData.organizationAccount.organizationId,
    },
  })

  return { ok: true }
}
