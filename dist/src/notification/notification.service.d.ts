import { PrismaService } from '../prisma/prisma.service';
import { NotificationType } from '@prisma/client';
export declare class NotificationService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: {
        tenantId: string;
        type: NotificationType;
        title: string;
        body?: string;
        userId?: string;
        linkUrl?: string;
        metadata?: any;
    }): Promise<{
        id: string;
        createdAt: Date;
        tenantId: string;
        type: import("@prisma/client").$Enums.NotificationType;
        userId: string | null;
        title: string;
        body: string | null;
        linkUrl: string | null;
        metadata: import("@prisma/client/runtime/client").JsonValue | null;
        isRead: boolean;
        readAt: Date | null;
    }>;
    list(tenantId: string, userId: string, params: {
        isRead?: boolean;
        type?: NotificationType;
        limit?: number;
        offset?: number;
    }): Promise<{
        id: string;
        createdAt: Date;
        tenantId: string;
        type: import("@prisma/client").$Enums.NotificationType;
        userId: string | null;
        title: string;
        body: string | null;
        linkUrl: string | null;
        metadata: import("@prisma/client/runtime/client").JsonValue | null;
        isRead: boolean;
        readAt: Date | null;
    }[]>;
    getUnreadCount(tenantId: string, userId: string): Promise<number>;
    markRead(id: string, userId: string): Promise<import("@prisma/client").Prisma.BatchPayload>;
    markAllRead(tenantId: string, userId: string): Promise<import("@prisma/client").Prisma.BatchPayload>;
    createForTenant(data: {
        tenantId: string;
        type: NotificationType;
        title: string;
        body?: string;
        linkUrl?: string;
        metadata?: any;
    }): Promise<{
        id: string;
        createdAt: Date;
        tenantId: string;
        type: import("@prisma/client").$Enums.NotificationType;
        userId: string | null;
        title: string;
        body: string | null;
        linkUrl: string | null;
        metadata: import("@prisma/client/runtime/client").JsonValue | null;
        isRead: boolean;
        readAt: Date | null;
    }>;
}
