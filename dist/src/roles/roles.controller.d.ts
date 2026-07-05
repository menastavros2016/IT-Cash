import { RolesService } from './roles.service';
export declare class RolesController {
    private rolesService;
    constructor(rolesService: RolesService);
    getAll(tenantId: string): Promise<({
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
    getOne(tenantId: string, id: string): Promise<{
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
    create(tenantId: string, body: {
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
    update(tenantId: string, id: string, body: {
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
