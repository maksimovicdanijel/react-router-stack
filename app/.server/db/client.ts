import { type Prisma, PrismaClient } from '@prisma/client'

export const prisma = new PrismaClient()

export type EntityFunctionOptions = {
  client: Prisma.TransactionClient | PrismaClient
}
