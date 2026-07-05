import { PrismaService } from '../prisma/prisma.service';
export declare class SettingsService {
    private prisma;
    constructor(prisma: PrismaService);
    get(tenantId: string, key: string): Promise<import("@prisma/client/runtime/client").JsonValue>;
    getAll(tenantId: string): Promise<{}>;
    set(tenantId: string, key: string, value: any): Promise<{
        id: string;
        updatedAt: Date;
        tenantId: string;
        key: string;
        value: import("@prisma/client/runtime/client").JsonValue;
    }>;
    setMany(tenantId: string, data: Record<string, any>): Promise<{}>;
}
