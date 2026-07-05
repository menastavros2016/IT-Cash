import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const FULL_PERMISSIONS = [
  'dashboard:view',
  'transactions:create', 'transactions:view',
  'wallets:view', 'wallets:manage',
  'customers:view', 'customers:create', 'customers:manage',
  'shifts:open', 'shifts:close', 'shifts:view',
  'users:view', 'users:create', 'users:edit', 'users:delete',
  'roles:view', 'roles:manage',
  'settings:view', 'settings:edit',
  'reports:view',
  'fraud:view', 'fraud:resolve',
  'reconciliation:create', 'reconciliation:view',
  'sms:view',
  'credit:send', 'credit:payment', 'credit:view',
  'notifications:view',
];

const CASHIER_PERMISSIONS = [
  'dashboard:view',
  'transactions:create', 'transactions:view',
  'wallets:view',
  'customers:view', 'customers:create',
  'shifts:open', 'shifts:close', 'shifts:view',
];

const SUPERVISOR_PERMISSIONS = [
  ...CASHIER_PERMISSIONS,
  'reports:view',
  'fraud:view',
  'reconciliation:view',
  'users:view',
  'settings:view',
];

async function main() {
  const hash = await bcrypt.hash('123456', 10);

  // Upsert main tenant
  const tenant = await prisma.tenant.upsert({
    where: { code: 'default' },
    update: { name: 'المحل الرئيسي' },
    create: { name: 'المحل الرئيسي', code: 'default' },
  });

  // Upsert roles
  const ownerRole = await prisma.role.upsert({
    where: { tenantId_name: { tenantId: tenant.id, name: 'OWNER' } },
    update: { permissions: FULL_PERMISSIONS },
    create: { tenantId: tenant.id, name: 'OWNER', permissions: FULL_PERMISSIONS },
  });

  await prisma.role.upsert({
    where: { tenantId_name: { tenantId: tenant.id, name: 'CASHIER' } },
    update: { permissions: CASHIER_PERMISSIONS },
    create: { tenantId: tenant.id, name: 'CASHIER', permissions: CASHIER_PERMISSIONS },
  });

  await prisma.role.upsert({
    where: { tenantId_name: { tenantId: tenant.id, name: 'SUPERVISOR' } },
    update: { permissions: SUPERVISOR_PERMISSIONS },
    create: { tenantId: tenant.id, name: 'SUPERVISOR', permissions: SUPERVISOR_PERMISSIONS },
  });

  // Upsert admin user
  await prisma.user.upsert({
    where: { email: 'admin@test.com' },
    update: { passwordHash: hash, name: 'Admin User', roleId: ownerRole.id, isActive: true },
    create: { tenantId: tenant.id, email: 'admin@test.com', passwordHash: hash, name: 'Admin User', roleId: ownerRole.id },
  });

  // Upsert super admin
  const superHash = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { email: 'super@admin.com' },
    update: { passwordHash: superHash, name: 'Super Admin', isActive: true, isSuperAdmin: true, roleId: ownerRole.id },
    create: { tenantId: tenant.id, email: 'super@admin.com', passwordHash: superHash, name: 'Super Admin', isSuperAdmin: true, roleId: ownerRole.id },
  });

  // Upsert accounts
  const accountData = [
    { name: 'محفظة فودافون كاش', type: 'WALLET_VODAFONE_CASH' as const, code: 'WALLET-VC' },
    { name: 'محفظة اورانج كاش', type: 'WALLET_ORANGE_CASH' as const, code: 'WALLET-OC' },
    { name: 'محفظة اتصالات كاش', type: 'WALLET_ETISALAT_CASH' as const, code: 'WALLET-EC' },
    { name: 'محفظة وي باي', type: 'WALLET_WE_PAY' as const, code: 'WALLET-WP' },
    { name: 'الخزنة', type: 'CASH_DRAWER' as const, code: 'CASH-DRWR' },
    { name: 'حساب العملاء (مقاصة)', type: 'CUSTOMER_TRANSACTIONS' as const, code: 'CUST-CLR' },
    { name: 'ذمم مدينة (عملاء)', type: 'RECEIVABLE' as const, code: 'RECV' },
  ];

  for (const acc of accountData) {
    await prisma.account.upsert({
      where: { tenantId_code: { tenantId: tenant.id, code: acc.code } },
      update: { name: acc.name },
      create: { tenantId: tenant.id, ...acc },
    });
  }

  // Upsert subscription
  const endDate = new Date();
  endDate.setFullYear(endDate.getFullYear() + 10);
  await prisma.subscription.upsert({
    where: { tenantId: tenant.id },
    update: { plan: 'ANNUAL', startDate: new Date(), endDate, status: 'ACTIVE' },
    create: { tenantId: tenant.id, plan: 'ANNUAL', startDate: new Date(), endDate, status: 'ACTIVE' },
  });

  console.log('Seed completed successfully');
  console.log(`  Tenant: ${tenant.code} (${tenant.id})`);
  console.log(`  Roles: OWNER, CASHIER, SUPERVISOR`);
  console.log(`  Admin: admin@test.com / 123456 (role: OWNER)`);
  console.log(`  Super Admin: super@admin.com / admin123 (isSuperAdmin: true)`);
  console.log(`  Accounts: ${accountData.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());