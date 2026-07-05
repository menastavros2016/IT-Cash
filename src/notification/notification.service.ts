import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationType } from '@prisma/client';

@Injectable()
export class NotificationService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    tenantId: string;
    type: NotificationType;
    title: string;
    body?: string;
    userId?: string;
    linkUrl?: string;
    metadata?: any;
  }) {
    return this.prisma.notification.create({ data });
  }

  async list(tenantId: string, userId: string, params: { isRead?: boolean; type?: NotificationType; limit?: number; offset?: number }) {
    const where: any = { tenantId };
    where.OR = [{ userId }, { userId: null }];
    if (params.isRead !== undefined) where.isRead = params.isRead;
    if (params.type) where.type = params.type;
    return this.prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: params.limit || 50,
      skip: params.offset || 0,
    });
  }

  async getUnreadCount(tenantId: string, userId: string) {
    const where: any = { tenantId, isRead: false };
    where.OR = [{ userId }, { userId: null }];
    return this.prisma.notification.count({ where });
  }

  async markRead(id: string, userId: string) {
    return this.prisma.notification.updateMany({
      where: { id, OR: [{ userId }, { userId: null }] },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async markAllRead(tenantId: string, userId: string) {
    const where: any = { tenantId, isRead: false };
    where.OR = [{ userId }, { userId: null }];
    return this.prisma.notification.updateMany({
      where,
      data: { isRead: true, readAt: new Date() },
    });
  }

  async createForTenant(data: {
    tenantId: string;
    type: NotificationType;
    title: string;
    body?: string;
    linkUrl?: string;
    metadata?: any;
  }) {
    return this.prisma.notification.create({
      data: { ...data, userId: null },
    });
  }
}
