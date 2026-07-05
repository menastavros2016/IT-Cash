"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const adapter_pg_1 = require("@prisma/adapter-pg");
const bcrypt = __importStar(require("bcrypt"));
const adapter = new adapter_pg_1.PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new client_1.PrismaClient({ adapter });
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
    const tenant = await prisma.tenant.upsert({
        where: { code: 'default' },
        update: { name: 'المحل الرئيسي' },
        create: { name: 'المحل الرئيسي', code: 'default' },
    });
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
    await prisma.user.upsert({
        where: { email: 'admin@test.com' },
        update: { passwordHash: hash, name: 'Admin User', roleId: ownerRole.id, isActive: true },
        create: { tenantId: tenant.id, email: 'admin@test.com', passwordHash: hash, name: 'Admin User', roleId: ownerRole.id },
    });
    const superHash = await bcrypt.hash('admin123', 10);
    await prisma.user.upsert({
        where: { email: 'super@admin.com' },
        update: { passwordHash: superHash, name: 'Super Admin', isActive: true, isSuperAdmin: true, roleId: ownerRole.id },
        create: { tenantId: tenant.id, email: 'super@admin.com', passwordHash: superHash, name: 'Super Admin', isSuperAdmin: true, roleId: ownerRole.id },
    });
    const accountData = [
        { name: 'محفظة فودافون كاش', type: 'WALLET_VODAFONE_CASH', code: 'WALLET-VC' },
        { name: 'محفظة اورانج كاش', type: 'WALLET_ORANGE_CASH', code: 'WALLET-OC' },
        { name: 'محفظة اتصالات كاش', type: 'WALLET_ETISALAT_CASH', code: 'WALLET-EC' },
        { name: 'محفظة وي باي', type: 'WALLET_WE_PAY', code: 'WALLET-WP' },
        { name: 'الخزنة', type: 'CASH_DRAWER', code: 'CASH-DRWR' },
        { name: 'حساب العملاء (مقاصة)', type: 'CUSTOMER_TRANSACTIONS', code: 'CUST-CLR' },
        { name: 'ذمم مدينة (عملاء)', type: 'RECEIVABLE', code: 'RECV' },
    ];
    for (const acc of accountData) {
        await prisma.account.upsert({
            where: { tenantId_code: { tenantId: tenant.id, code: acc.code } },
            update: { name: acc.name },
            create: { tenantId: tenant.id, ...acc },
        });
    }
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
//# sourceMappingURL=seed.js.map