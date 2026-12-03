import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function user(name: string, email: string, role: 'ADMIN' | 'VENDOR' | 'BUYER', area: string, phone: string) {
  const password = await bcrypt.hash('Password123!', 10);
  return prisma.user.upsert({
    where: { email },
    update: {},
    create: { name, email, role, area, phone, password },
  });
}

async function main() {
  await user('Evergreen Admin', 'admin@evergreen.test', 'ADMIN', 'Nairobi', '0700000000');
  const vendor = await user('Mama Njeri Greens', 'vendor@evergreen.test', 'VENDOR', 'Kisumu', '0711111111');
  await user('Test Buyer', 'buyer@evergreen.test', 'BUYER', 'Kisumu', '0722222222');

  const count = await prisma.listing.count({ where: { vendorId: vendor.id } });
  if (count === 0) {
    const inFiveDays = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
    await prisma.listing.createMany({
      data: [
        { vendorId: vendor.id, title: 'Bruised tomatoes', category: 'Vegetables', type: 'EDIBLE', quantity: 20, unit: 'kg', price: 40, bestBefore: inFiveDays, area: 'Kisumu' },
        { vendorId: vendor.id, title: 'Spotty bananas', category: 'Fruits', type: 'EDIBLE', quantity: 30, unit: 'bunch', price: 50, bestBefore: inFiveDays, area: 'Kisumu' },
        { vendorId: vendor.id, title: 'Cabbage leaves and peels', category: 'Vegetables', type: 'COMPOST', quantity: 50, unit: 'kg', price: 0, area: 'Kisumu' },
        { vendorId: vendor.id, title: 'Mango skins and stones', category: 'Fruits', type: 'COMPOST', quantity: 25, unit: 'kg', price: 0, area: 'Kisumu' },
      ],
    });
  }
  console.log('Seeded. Demo logins (password Password123!): admin@evergreen.test, vendor@evergreen.test, buyer@evergreen.test');
}

main().finally(() => prisma.$disconnect());
