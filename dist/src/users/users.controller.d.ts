import { UsersService } from './users.service';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    getAll(tenantId: string): Promise<({
        role: {
            id: string;
            name: string;
        };
    } & {
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        email: string;
        passwordHash: string;
        roleId: string;
        isSuperAdmin: boolean;
    })[]>;
    getOne(tenantId: string, id: string): Promise<{
        role: {
            id: string;
            name: string;
            permissions: import("@prisma/client/runtime/client").JsonValue;
        };
    } & {
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        email: string;
        passwordHash: string;
        roleId: string;
        isSuperAdmin: boolean;
    }>;
    create(tenantId: string, body: {
        email: string;
        password: string;
        name: string;
        roleId: string;
    }): Promise<{
        role: {
            id: string;
            name: string;
        };
    } & {
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        email: string;
        passwordHash: string;
        roleId: string;
        isSuperAdmin: boolean;
    }>;
    update(tenantId: string, id: string, body: {
        email?: string;
        name?: string;
        roleId?: string;
        isActive?: boolean;
        password?: string;
    }): Promise<{
        role: {
            id: string;
            name: string;
        };
    } & {
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        email: string;
        passwordHash: string;
        roleId: string;
        isSuperAdmin: boolean;
    }>;
    remove(tenantId: string, id: string): Promise<{
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        email: string;
        passwordHash: string;
        roleId: string;
        isSuperAdmin: boolean;
    }>;
}
