import { PrismaService } from '../prisma/prisma.service';
export declare class TenantsService {
    private prisma;
    constructor(prisma: PrismaService);
    getAll(): Promise<({
        subscription: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            plan: string;
            startDate: Date;
            endDate: Date;
            status: string;
        } | null;
        _count: {
            users: number;
        };
    } & {
        id: string;
        code: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    })[]>;
    getById(id: string): Promise<{
        subscription: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            plan: string;
            startDate: Date;
            endDate: Date;
            status: string;
        } | null;
        _count: {
            users: number;
            transactions: number;
        };
    } & {
        id: string;
        code: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    create(data: {
        name: string;
        code: string;
        email: string;
        password: string;
        ownerName: string;
    }): Promise<{
        id: string;
        code: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    createTrial(data: {
        name: string;
        code: string;
        email: string;
        password: string;
        ownerName: string;
    }): Promise<({
        subscription: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            plan: string;
            startDate: Date;
            endDate: Date;
            status: string;
        } | null;
    } & {
        id: string;
        code: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }) | null>;
    setSubscription(tenantId: string, data: {
        plan: string;
        startDate: string;
        endDate: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        plan: string;
        startDate: Date;
        endDate: Date;
        status: string;
    }>;
    toggleStatus(tenantId: string): Promise<{
        id: string;
        code: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
