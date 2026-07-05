import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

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
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(tenantCode: string, tenantName: string, email: string, password: string, name: string) {
    const existingTenant = await this.prisma.tenant.findUnique({ where: { code: tenantCode } });
    if (existingTenant) {
      throw new ConflictException('Tenant code already exists');
    }

    const existingUser = await this.prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: { name: tenantName, code: tenantCode },
      });

      const ownerRole = await tx.role.create({
        data: { tenantId: tenant.id, name: 'OWNER', permissions: FULL_PERMISSIONS },
      });
      await tx.role.create({
        data: { tenantId: tenant.id, name: 'CASHIER', permissions: [
          'dashboard:view', 'transactions:create', 'transactions:view',
          'wallets:view', 'customers:view', 'customers:create',
          'shifts:open', 'shifts:close', 'shifts:view',
        ]},
      });
      await tx.role.create({
        data: { tenantId: tenant.id, name: 'SUPERVISOR', permissions: [
          'dashboard:view', 'transactions:create', 'transactions:view',
          'wallets:view', 'customers:view', 'customers:create',
          'shifts:open', 'shifts:close', 'shifts:view',
          'reports:view', 'fraud:view', 'reconciliation:view',
          'users:view', 'settings:view',
        ]},
      });

      const newUser = await tx.user.create({
        data: { tenantId: tenant.id, email, passwordHash, name, roleId: ownerRole.id },
      });

      await tx.account.createMany({
        data: [
          { tenantId: tenant.id, name: 'محفظة فودافون كاش', type: 'WALLET_VODAFONE_CASH', code: 'WALLET-VC' },
          { tenantId: tenant.id, name: 'محفظة اورانج كاش', type: 'WALLET_ORANGE_CASH', code: 'WALLET-OC' },
          { tenantId: tenant.id, name: 'محفظة اتصالات كاش', type: 'WALLET_ETISALAT_CASH', code: 'WALLET-EC' },
          { tenantId: tenant.id, name: 'محفظة وي باي', type: 'WALLET_WE_PAY', code: 'WALLET-WP' },
          { tenantId: tenant.id, name: 'الخزنة', type: 'CASH_DRAWER', code: 'CASH-DRWR' },
          { tenantId: tenant.id, name: 'حساب العملاء', type: 'CUSTOMER_TRANSACTIONS', code: 'CUST-CLR' },
        ],
      });

      return { user: newUser, role: ownerRole };
    });

    const token = this.jwtService.sign({
      sub: result.user.id,
      tenantId: result.user.tenantId,
      role: result.role.name,
      permissions: result.role.permissions,
    });

    return {
      token,
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.role.name,
        permissions: result.role.permissions,
        tenantId: result.user.tenantId,
        isSuperAdmin: result.user.isSuperAdmin || false,
      },
    };
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.jwtService.sign({
      sub: user.id,
      tenantId: user.tenantId,
      role: user.role.name,
      permissions: user.role.permissions,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role.name,
        permissions: user.role.permissions,
        tenantId: user.tenantId,
        isSuperAdmin: user.isSuperAdmin || false,
      },
    };
  }
}
