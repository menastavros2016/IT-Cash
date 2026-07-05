import { PrismaService } from '../prisma/prisma.service';
export declare class RolesService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(tenantId: string): Promise<({
        _count: {
            users: number;
        };
    } & {
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        permissions: import("@prisma/client/runtime/client").JsonValue;
    })[]>;
    findOne(tenantId: string, id: string): Promise<{
        _count: {
            users: number;
        };
    } & {
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        permissions: import("@prisma/client/runtime/client").JsonValue;
    }>;
    create(tenantId: string, data: {
        name: string;
        permissions: string[];
    }): Promise<{
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        permissions: import("@prisma/client/runtime/client").JsonValue;
    }>;
    update(tenantId: string, id: string, data: {
        name?: string;
        permissions?: string[];
        isActive?: boolean;
    }): Promise<{
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        permissions: import("@prisma/client/runtime/client").JsonValue;
    }>;
}
