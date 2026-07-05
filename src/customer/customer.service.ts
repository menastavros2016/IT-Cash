import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CustomerService {
  constructor(private prisma: PrismaService) {}

  async search(tenantId: string, query?: string) {
    if (!query || query.length < 2) {
      return this.prisma.customer.findMany({
        where: { tenantId },
        include: { phones: { take: 5 } },
        orderBy: { createdAt: 'desc' },
        take: 20,
      });
    }
    const byPhone = await this.prisma.customerPhone.findMany({
      where: { tenantId, phone: { contains: query } },
      include: { customer: { include: { phones: { take: 5 } } } },
      take: 20,
    });
    const fromPhoneIds = byPhone.map((p) => p.customerId);
    const byName = await this.prisma.customer.findMany({
      where: { tenantId, name: { contains: query, mode: 'insensitive' }, id: { notIn: fromPhoneIds } },
      include: { phones: { take: 5 } },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    const fromPhone = byPhone.map((p) => p.customer);
    return [...fromPhone, ...byName];
  }

  async findById(id: string) {
    return this.prisma.customer.findUnique({
      where: { id },
      include: { phones: true },
    });
  }

  async findByPhone(tenantId: string, phone: string) {
    const cp = await this.prisma.customerPhone.findUnique({
      where: { tenantId_phone: { tenantId, phone } },
      include: { customer: true },
    });
    return cp?.customer ?? null;
  }

  async create(tenantId: string, data: { name: string; phone?: string }) {
    return this.prisma.customer.create({
      data: {
        tenantId,
        name: data.name,
        ...(data.phone ? { phones: { create: { tenantId, phone: data.phone, isPrimary: true } } } : {}),
      },
      include: { phones: true },
    });
  }

  async update(id: string, data: { name?: string; creditLimit?: number; dailyLimit?: number; monthlyLimit?: number; isActive?: boolean }) {
    return this.prisma.customer.update({
      where: { id },
      data,
      include: { phones: true },
    });
  }

  async addPhone(customerId: string, tenantId: string, phone: string) {
    return this.prisma.customerPhone.create({
      data: { customerId, tenantId, phone },
    });
  }

  async removePhone(phoneId: string) {
    return this.prisma.customerPhone.delete({ where: { id: phoneId } });
  }

  async findOrCreate(tenantId: string, data: { name: string; phone: string }) {
    const existing = await this.findByPhone(tenantId, data.phone);
    if (existing) {
      if (existing.name !== data.name) {
        return this.prisma.customer.update({ where: { id: existing.id }, data: { name: data.name }, include: { phones: true } });
      }
      return existing;
    }
    return this.create(tenantId, data);
  }

  async getStatement(customerId: string) {
    return this.prisma.transaction.findMany({
      where: { customerId },
      include: { entries: true },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }
}
