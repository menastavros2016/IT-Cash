import { NotificationService } from './notification.service';
import { NotificationType } from '@prisma/client';
export declare class NotificationController {
    private service;
    constructor(service: NotificationService);
    list(tenantId: string, req: any, isRead?: string, type?: NotificationType, limit?: string, offset?: string): Promise<{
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
    unreadCount(tenantId: string, req: any): Promise<{
        count: number;
    }>;
    markRead(id: string, req: any): Promise<import("@prisma/client").Prisma.BatchPayload>;
    markAllRead(tenantId: string, req: any): Promise<import("@prisma/client").Prisma.BatchPayload>;
    broadcast(tenantId: string, body: {
        title: string;
        body?: string;
        linkUrl?: string;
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
