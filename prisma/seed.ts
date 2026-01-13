import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create admin user
  const adminPasswordHash = await bcrypt.hash('admin123', 12)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      passwordHash: adminPasswordHash,
      role: 'admin',
    },
  })
  console.log('✅ Created admin user:', admin.email)

  // Create sample customer users
  const customerPasswordHash = await bcrypt.hash('customer123', 12)
  
  const customer1 = await prisma.user.upsert({
    where: { email: 'john@example.com' },
    update: {},
    create: {
      email: 'john@example.com',
      passwordHash: customerPasswordHash,
      role: 'customer',
      customer: {
        create: {
          name: 'John Doe',
          phone: '+1234567890',
        },
      },
    },
  })
  console.log('✅ Created customer:', customer1.email)

  const customer2 = await prisma.user.upsert({
    where: { email: 'jane@example.com' },
    update: {},
    create: {
      email: 'jane@example.com',
      passwordHash: customerPasswordHash,
      role: 'customer',
      customer: {
        create: {
          name: 'Jane Smith',
          phone: '+1987654321',
        },
      },
    },
  })
  console.log('✅ Created customer:', customer2.email)

  // Create subscription packs
  const basicPack = await prisma.subscriptionPack.upsert({
    where: { sku: 'basic-plan' },
    update: {},
    create: {
      name: 'Basic Plan',
      description: 'Essential features for individual users. Includes basic support and standard features.',
      sku: 'basic-plan',
      price: 9.99,
      validityMonths: 1,
    },
  })
  console.log('✅ Created pack:', basicPack.name)

  const proPack = await prisma.subscriptionPack.upsert({
    where: { sku: 'pro-plan' },
    update: {},
    create: {
      name: 'Professional Plan',
      description: 'Advanced features for professionals. Includes priority support and advanced analytics.',
      sku: 'pro-plan',
      price: 29.99,
      validityMonths: 6,
    },
  })
  console.log('✅ Created pack:', proPack.name)

  const enterprisePack = await prisma.subscriptionPack.upsert({
    where: { sku: 'enterprise-plan' },
    update: {},
    create: {
      name: 'Enterprise Plan',
      description: 'Full access to all features. Includes dedicated support, custom integrations, and unlimited usage.',
      sku: 'enterprise-plan',
      price: 99.99,
      validityMonths: 12,
    },
  })
  console.log('✅ Created pack:', enterprisePack.name)

  // Get customer records
  const johnCustomer = await prisma.customer.findFirst({
    where: { user: { email: 'john@example.com' } },
  })

  if (johnCustomer) {
    // Create sample subscription for John
    const subscription = await prisma.subscription.upsert({
      where: { id: 1 },
      update: {},
      create: {
        customerId: johnCustomer.id,
        packId: proPack.id,
        status: 'active',
        requestedAt: new Date('2024-01-01'),
        approvedAt: new Date('2024-01-02'),
        assignedAt: new Date('2024-01-02'),
        expiresAt: new Date('2024-07-02'),
      },
    })
    console.log('✅ Created subscription for John:', subscription.id)
  }

  console.log('🎉 Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
