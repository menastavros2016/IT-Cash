import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

const FULL_PERMISSIONS = [
  'dashboard:view',
  'transactions:create', 'transactions:view',
  'wallets:view', 'wallets:manage',
  'customers:view', 'customers:create',
  'shifts:open', 'shifts:close', 'shifts:view',
  'users:view', 'users:create', 'users:edit', 'users:delete',
  'roles:view', 'roles:manage',
  'settings:view', 'settings:edit',
  'reports:view',
  'fraud:view', 'fraud:resolve',
  'reconciliation:create', 'reconciliation:view',
  'sms:view',
];

@Injectable()
export class TenantsService {
  constructor(private prisma: PrismaService) {}

  async getAll() {
    return this.prisma.tenant.findMany({
      include: { subscription: true, _count: { select: { users: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getById(id: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id },
      include: { subscription: true, _count: { select: { users: true, transactions: true } } },
    });
    if (!tenant) throw new NotFoundException('Tenant not found');
    return tenant;
  }

  async create(data: { name: string; code: string; email: string; password: string; ownerName: string }) {
    const existing = await this.prisma.tenant.findUnique({ where: { code: data.code } });
    if (existing) throw new BadRequestException('Tenant code already exists');

    const existingUser = await this.prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) throw new BadRequestException('Email already registered');

    const passwordHash = await bcrypt.hash(data.password, 10);

    return this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({ data: { name: data.name, code: data.code } });

      const ownerRole = await tx.role.create({
        data: { tenantId: tenant.id, name: 'OWNER', permissions: FULL_PERMISSIONS },
      });
      await tx.role.create({ data: { tenantId: tenant.id, name: 'CASHIER', permissions: [
        'dashboard:view', 'transactions:create', 'transactions:view',
        'wallets:view', 'customers:view', 'customers:create',
        'shifts:open', 'shifts:close', 'shifts:view',
      ]}});
      await tx.role.create({ data: { tenantId: tenant.id, name: 'SUPERVISOR', permissions: [
        'dashboard:view', 'transactions:create', 'transactions:view',
        'wallets:view', 'customers:view', 'customers:create',
        'shifts:open', 'shifts:close', 'shifts:view',
        'reports:view', 'fraud:view', 'reconciliation:view',
        'users:view', 'settings:view',
      ]}});

      await tx.user.create({ data: { tenantId: tenant.id, email: data.email, passwordHash, name: data.ownerName, roleId: ownerRole.id } });

      await tx.account.createMany({ data: [
        { tenantId: tenant.id, name: 'محفظة فودافون كاش', type: 'WALLET_VODAFONE_CASH', code: 'WALLET-VC' },
        { tenantId: tenant.id, name: 'محفظة اورانج كاش', type: 'WALLET_ORANGE_CASH', code: 'WALLET-OC' },
        { tenantId: tenant.id, name: 'محفظة اتصالات كاش', type: 'WALLET_ETISALAT_CASH', code: 'WALLET-EC' },
        { tenantId: tenant.id, name: 'محفظة وي باي', type: 'WALLET_WE_PAY', code: 'WALLET-WP' },
        { tenantId: tenant.id, name: 'الخزنة', type: 'CASH_DRAWER', code: 'CASH-DRWR' },
        { tenantId: tenant.id, name: 'حساب العملاء', type: 'CUSTOMER_TRANSACTIONS', code: 'CUST-CLR' },
      ]});

      return tenant;
    });
  }

  async createTrial(data: { name: string; code: string; email: string; password: string; ownerName: string }) {
    const tenant = await this.create(data);
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 7);

    await this.prisma.subscription.create({
      data: { tenantId: tenant.id, plan: 'TRIAL', startDate: new Date(), endDate, status: 'ACTIVE' },
    });

    return this.prisma.tenant.findUnique({
      where: { id: tenant.id },
      include: { subscription: true },
    });
  }

  async setSubscription(tenantId: string, data: { plan: string; startDate: string; endDate: string }) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    return this.prisma.subscription.upsert({
      where: { tenantId },
      create: {
        tenantId,
        plan: data.plan,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        status: 'ACTIVE',
      },
      update: {
        plan: data.plan,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        status: 'ACTIVE',
      },
    });
  }

  async toggleStatus(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Tenant not found');
    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: { isActive: !tenant.isActive },
    });
  }
}