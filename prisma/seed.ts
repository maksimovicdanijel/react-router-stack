/* eslint-disable no-console */
import { randomUUID } from 'node:crypto'
import {
  PrismaClient,
  OrganizationAccountRole,
  IdentityProvider,
} from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function hashPassword(password: string) {
  return bcrypt.hash(password, 10)
}

async function main() {
  console.log('🌱 Starting database seeding...')

  // Create demo users
  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: 'alice@example.com' },
      update: {},
      create: {
        firstName: 'Alice',
        lastName: 'Johnson',
        email: 'alice@example.com',
        password: await hashPassword('password123'),
        locale: 'en',
        theme: 'light',
        createdAt: new Date('2024-01-15'),
        identity: {
          create: {
            provider: IdentityProvider.email,
            providerId: randomUUID(),
          },
        },
      },
    }),
    prisma.user.upsert({
      where: { email: 'bob@example.com' },
      update: {},
      create: {
        firstName: 'Bob',
        lastName: 'Smith',
        email: 'bob@example.com',
        password: await hashPassword('password123'),
        locale: 'en',
        theme: 'dark',
        createdAt: new Date('2024-02-01'),
        identity: {
          create: {
            provider: IdentityProvider.email,
            providerId: randomUUID(),
          },
        },
      },
    }),
    prisma.user.upsert({
      where: { email: 'charlie@example.com' },
      update: {},
      create: {
        firstName: 'Charlie',
        lastName: 'Brown',
        email: 'charlie@example.com',
        password: await hashPassword('password123'),
        locale: 'en',
        theme: 'system',
        createdAt: new Date('2024-03-10'),
        identity: {
          create: {
            provider: IdentityProvider.email,
            providerId: randomUUID(),
          },
        },
      },
    }),
  ])

  console.log('✅ Created demo users')

  // Create demo organizations
  const personalOrg = await prisma.organization.upsert({
    where: { id: 'personal-finance-org' },
    update: {},
    create: {
      id: 'personal-finance-org',
      name: 'Personal Finance',
    },
  })

  const businessOrg = await prisma.organization.upsert({
    where: { id: 'small-business-org' },
    update: {},
    create: {
      id: 'small-business-org',
      name: 'Tech Startup LLC',
    },
  })

  const familyOrg = await prisma.organization.upsert({
    where: { id: 'family-budget-org' },
    update: {},
    create: {
      id: 'family-budget-org',
      name: 'Smith Family Budget',
    },
  })

  console.log('✅ Created demo organizations')

  // Create organization accounts (connect users to organizations)
  const orgAccounts = await Promise.all([
    // Alice - Admin of Personal Finance
    prisma.organizationAccount.upsert({
      where: {
        organizationId_userId: {
          organizationId: personalOrg.id,
          userId: users[0].id,
        },
      },
      update: {},
      create: {
        organizationId: personalOrg.id,
        userId: users[0].id,
        role: OrganizationAccountRole.admin,
      },
    }),
    // Bob - Admin of Tech Startup
    prisma.organizationAccount.upsert({
      where: {
        organizationId_userId: {
          organizationId: businessOrg.id,
          userId: users[1].id,
        },
      },
      update: {},
      create: {
        organizationId: businessOrg.id,
        userId: users[1].id,
        role: OrganizationAccountRole.admin,
      },
    }),
    // Charlie - Member of Tech Startup
    prisma.organizationAccount.upsert({
      where: {
        organizationId_userId: {
          organizationId: businessOrg.id,
          userId: users[2].id,
        },
      },
      update: {},
      create: {
        organizationId: businessOrg.id,
        userId: users[2].id,
        role: OrganizationAccountRole.member,
      },
    }),
    // Bob - Admin of Family Budget
    prisma.organizationAccount.upsert({
      where: {
        organizationId_userId: {
          organizationId: familyOrg.id,
          userId: users[1].id,
        },
      },
      update: {},
      create: {
        organizationId: familyOrg.id,
        userId: users[1].id,
        role: OrganizationAccountRole.admin,
      },
    }),
  ])

  console.log('✅ Created organization accounts')

  // Create some pending organization invites
  await Promise.all([
    prisma.organizationInvite.upsert({
      where: {
        organizationId_email: {
          organizationId: businessOrg.id,
          email: 'diana@example.com',
        },
      },
      update: {},
      create: {
        email: 'diana@example.com',
        organizationId: businessOrg.id,
        organizationAccountId: orgAccounts[1].id,
        token: 'sample-invite-token-1',
        status: 'pending',
      },
    }),
    prisma.organizationInvite.upsert({
      where: {
        organizationId_email: {
          organizationId: familyOrg.id,
          email: 'alice@example.com',
        },
      },
      update: {},
      create: {
        email: 'alice@example.com',
        organizationId: familyOrg.id,
        organizationAccountId: orgAccounts[3].id,
        token: 'sample-invite-token-2',
        status: 'pending',
      },
    }),
  ])

  console.log('✅ Created pending invitations')

  console.log('\n🎉 Database seeding completed successfully!')
  console.log('\n📊 Summary:')
  console.log(`• ${users.length} demo users created`)
  console.log(`• 3 organizations created`)
  console.log(`• ${orgAccounts.length} organization memberships created`)
  console.log(`• 2 pending invitations created`)

  console.log('\n🔑 Demo login credentials:')
  console.log('• alice@example.com / password123 (Personal Finance admin)')
  console.log(
    '• bob@example.com / password123 (Tech Startup admin, Family Budget admin)',
  )
  console.log('• charlie@example.com / password123 (Tech Startup member)')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
