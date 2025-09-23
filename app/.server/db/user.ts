import { type Prisma } from '@prisma/client'
import { type EntityFunctionOptions, prisma } from '~/.server/db/client'

export async function findUserById(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    include: { organizationAccounts: true },
  })
}

export async function updateUserPassword({
  userId,
  password,
  shouldResetPasswordToken = true,
}: {
  userId: string
  password: string
  shouldResetPasswordToken?: boolean
}) {
  await prisma.user.update({
    where: { id: userId },
    data: {
      password,
      ...(shouldResetPasswordToken ? { resetPasswordToken: null } : {}),
    },
  })
}

export async function findUserByResetToken(token: string) {
  return prisma.user.findFirst({
    where: { resetPasswordToken: token },
  })
}

export async function updateUserResetPasswordToken(
  email: string,
  token: string,
) {
  await prisma.user.update({
    where: { email },
    data: { resetPasswordToken: token },
  })
}

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email },
  })
}

export async function updateUser(id: string, data: Prisma.UserUpdateInput) {
  return prisma.user.update({
    where: { id },
    data,
  })
}

export async function deleteUser(id: string) {
  await prisma.user.delete({
    where: { id },
  })
}

export async function createUser(
  data: Omit<Prisma.UserCreateInput, 'createdAt'>,
  options?: EntityFunctionOptions,
) {
  const client = options?.client ?? prisma

  return client.user.create({ data: { ...data, createdAt: new Date() } })
}
