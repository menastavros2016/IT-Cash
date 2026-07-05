import { TenantsService } from './tenants.service';
export declare class TenantsController {
    private tenantsService;
    constructor(tenantsService: TenantsService);
    trial(body: {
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
    create(body: {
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
    setSubscription(id: string, body: {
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
    toggleStatus(id: string): Promise<{
        id: string;
        code: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
