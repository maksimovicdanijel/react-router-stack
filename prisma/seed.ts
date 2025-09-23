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

  // Create expense categories
  const personalCategories = await Promise.all([
    prisma.category.upsert({
      where: { id: 'personal-food' },
      update: {},
      create: {
        id: 'personal-food',
        name: 'Food & Dining',
        organizationId: personalOrg.id,
      },
    }),
    prisma.category.upsert({
      where: { id: 'personal-transport' },
      update: {},
      create: {
        id: 'personal-transport',
        name: 'Transportation',
        organizationId: personalOrg.id,
      },
    }),
    prisma.category.upsert({
      where: { id: 'personal-entertainment' },
      update: {},
      create: {
        id: 'personal-entertainment',
        name: 'Entertainment',
        organizationId: personalOrg.id,
      },
    }),
    prisma.category.upsert({
      where: { id: 'personal-utilities' },
      update: {},
      create: {
        id: 'personal-utilities',
        name: 'Utilities',
        organizationId: personalOrg.id,
      },
    }),
  ])

  const businessCategories = await Promise.all([
    prisma.category.upsert({
      where: { id: 'business-office' },
      update: {},
      create: {
        id: 'business-office',
        name: 'Office Supplies',
        organizationId: businessOrg.id,
      },
    }),
    prisma.category.upsert({
      where: { id: 'business-software' },
      update: {},
      create: {
        id: 'business-software',
        name: 'Software & Tools',
        organizationId: businessOrg.id,
      },
    }),
    prisma.category.upsert({
      where: { id: 'business-marketing' },
      update: {},
      create: {
        id: 'business-marketing',
        name: 'Marketing',
        organizationId: businessOrg.id,
      },
    }),
    prisma.category.upsert({
      where: { id: 'business-travel' },
      update: {},
      create: {
        id: 'business-travel',
        name: 'Business Travel',
        organizationId: businessOrg.id,
      },
    }),
  ])

  const familyCategories = await Promise.all([
    prisma.category.upsert({
      where: { id: 'family-groceries' },
      update: {},
      create: {
        id: 'family-groceries',
        name: 'Groceries',
        organizationId: familyOrg.id,
      },
    }),
    prisma.category.upsert({
      where: { id: 'family-childcare' },
      update: {},
      create: {
        id: 'family-childcare',
        name: 'Childcare',
        organizationId: familyOrg.id,
      },
    }),
    prisma.category.upsert({
      where: { id: 'family-healthcare' },
      update: {},
      create: {
        id: 'family-healthcare',
        name: 'Healthcare',
        organizationId: familyOrg.id,
      },
    }),
  ])

  console.log('✅ Created expense categories')

  // Create sample expenses
  const personalExpenses = [
    {
      name: 'Grocery shopping at Whole Foods',
      amount: 12450, // $124.50 in cents
      date: new Date('2024-06-20'),
      categoryId: personalCategories[0].id,
      createdById: orgAccounts[0].id,
      organizationId: personalOrg.id,
      createdAt: new Date('2024-06-20'),
    },
    {
      name: 'Gas station fill-up',
      amount: 5800, // $58.00
      date: new Date('2024-06-19'),
      categoryId: personalCategories[1].id,
      createdById: orgAccounts[0].id,
      organizationId: personalOrg.id,
      createdAt: new Date('2024-06-19'),
    },
    {
      name: 'Netflix subscription',
      amount: 1599, // $15.99
      date: new Date('2024-06-15'),
      categoryId: personalCategories[2].id,
      createdById: orgAccounts[0].id,
      organizationId: personalOrg.id,
      createdAt: new Date('2024-06-15'),
    },
    {
      name: 'Electric bill',
      amount: 8950, // $89.50
      date: new Date('2024-06-10'),
      categoryId: personalCategories[3].id,
      createdById: orgAccounts[0].id,
      organizationId: personalOrg.id,
      createdAt: new Date('2024-06-10'),
    },
  ]

  const businessExpenses = [
    {
      name: 'GitHub Pro subscription',
      amount: 2400, // $24.00
      date: new Date('2024-06-21'),
      categoryId: businessCategories[1].id,
      createdById: orgAccounts[1].id,
      organizationId: businessOrg.id,
      createdAt: new Date('2024-06-21'),
    },
    {
      name: 'Office chairs for team',
      amount: 89900, // $899.00
      date: new Date('2024-06-18'),
      categoryId: businessCategories[0].id,
      createdById: orgAccounts[1].id,
      organizationId: businessOrg.id,
      createdAt: new Date('2024-06-18'),
    },
    {
      name: 'Google Ads campaign',
      amount: 25000, // $250.00
      date: new Date('2024-06-16'),
      categoryId: businessCategories[2].id,
      createdById: orgAccounts[2].id,
      organizationId: businessOrg.id,
      createdAt: new Date('2024-06-16'),
    },
    {
      name: 'Conference flight tickets',
      amount: 65000, // $650.00
      date: new Date('2024-06-12'),
      categoryId: businessCategories[3].id,
      createdById: orgAccounts[1].id,
      organizationId: businessOrg.id,
      createdAt: new Date('2024-06-12'),
    },
  ]

  const familyExpenses = [
    {
      name: 'Weekly grocery shopping',
      amount: 18750, // $187.50
      date: new Date('2024-06-22'),
      categoryId: familyCategories[0].id,
      createdById: orgAccounts[3].id,
      organizationId: familyOrg.id,
      createdAt: new Date('2024-06-22'),
    },
    {
      name: 'Daycare payment',
      amount: 120000, // $1200.00
      date: new Date('2024-06-01'),
      categoryId: familyCategories[1].id,
      createdById: orgAccounts[3].id,
      organizationId: familyOrg.id,
      createdAt: new Date('2024-06-01'),
    },
    {
      name: 'Pediatrician visit',
      amount: 15000, // $150.00
      date: new Date('2024-06-14'),
      categoryId: familyCategories[2].id,
      createdById: orgAccounts[3].id,
      organizationId: familyOrg.id,
      createdAt: new Date('2024-06-14'),
    },
  ]

  await Promise.all([
    ...personalExpenses.map((expense) =>
      prisma.expense.upsert({
        where: {
          id: `personal-${expense.name.toLowerCase().replace(/\s+/g, '-')}`,
        },
        update: {},
        create: {
          id: `personal-${expense.name.toLowerCase().replace(/\s+/g, '-')}`,
          ...expense,
        },
      }),
    ),
    ...businessExpenses.map((expense) =>
      prisma.expense.upsert({
        where: {
          id: `business-${expense.name.toLowerCase().replace(/\s+/g, '-')}`,
        },
        update: {},
        create: {
          id: `business-${expense.name.toLowerCase().replace(/\s+/g, '-')}`,
          ...expense,
        },
      }),
    ),
    ...familyExpenses.map((expense) =>
      prisma.expense.upsert({
        where: {
          id: `family-${expense.name.toLowerCase().replace(/\s+/g, '-')}`,
        },
        update: {},
        create: {
          id: `family-${expense.name.toLowerCase().replace(/\s+/g, '-')}`,
          ...expense,
        },
      }),
    ),
  ])

  console.log('✅ Created sample expenses')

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
  console.log(
    `• ${personalCategories.length + businessCategories.length + familyCategories.length} expense categories created`,
  )
  console.log(
    `• ${personalExpenses.length + businessExpenses.length + familyExpenses.length} sample expenses created`,
  )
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
