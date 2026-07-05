import { CustomerService } from './customer.service';
export declare class CustomerController {
    private customerService;
    constructor(customerService: CustomerService);
    search(tenantId: string, q?: string): Promise<({
        phones: {
            id: string;
            createdAt: Date;
            tenantId: string;
            customerId: string;
            phone: string;
            isPrimary: boolean;
        }[];
    } & {
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        balance: import("@prisma/client-runtime-utils").Decimal;
        creditLimit: import("@prisma/client-runtime-utils").Decimal;
        dailyLimit: import("@prisma/client-runtime-utils").Decimal;
        monthlyLimit: import("@prisma/client-runtime-utils").Decimal;
        dailyUsed: import("@prisma/client-runtime-utils").Decimal;
        monthlyUsed: import("@prisma/client-runtime-utils").Decimal;
        lastDailyReset: Date;
        lastMonthlyReset: Date;
    })[]>;
    get(id: string): Promise<({
        phones: {
            id: string;
            createdAt: Date;
            tenantId: string;
            customerId: string;
            phone: string;
            isPrimary: boolean;
        }[];
    } & {
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        balance: import("@prisma/client-runtime-utils").Decimal;
        creditLimit: import("@prisma/client-runtime-utils").Decimal;
        dailyLimit: import("@prisma/client-runtime-utils").Decimal;
        monthlyLimit: import("@prisma/client-runtime-utils").Decimal;
        dailyUsed: import("@prisma/client-runtime-utils").Decimal;
        monthlyUsed: import("@prisma/client-runtime-utils").Decimal;
        lastDailyReset: Date;
        lastMonthlyReset: Date;
    }) | null>;
    create(tenantId: string, body: {
        name: string;
        phone?: string;
    }): Promise<{
        phones: {
            id: string;
            createdAt: Date;
            tenantId: string;
            customerId: string;
            phone: string;
            isPrimary: boolean;
        }[];
    } & {
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        balance: import("@prisma/client-runtime-utils").Decimal;
        creditLimit: import("@prisma/client-runtime-utils").Decimal;
        dailyLimit: import("@prisma/client-runtime-utils").Decimal;
        monthlyLimit: import("@prisma/client-runtime-utils").Decimal;
        dailyUsed: import("@prisma/client-runtime-utils").Decimal;
        monthlyUsed: import("@prisma/client-runtime-utils").Decimal;
        lastDailyReset: Date;
        lastMonthlyReset: Date;
    }>;
    update(id: string, body: {
        name?: string;
        creditLimit?: number;
        dailyLimit?: number;
        monthlyLimit?: number;
        isActive?: boolean;
    }): Promise<{
        phones: {
            id: string;
            createdAt: Date;
            tenantId: string;
            customerId: string;
            phone: string;
            isPrimary: boolean;
        }[];
    } & {
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        balance: import("@prisma/client-runtime-utils").Decimal;
        creditLimit: import("@prisma/client-runtime-utils").Decimal;
        dailyLimit: import("@prisma/client-runtime-utils").Decimal;
        monthlyLimit: import("@prisma/client-runtime-utils").Decimal;
        dailyUsed: import("@prisma/client-runtime-utils").Decimal;
        monthlyUsed: import("@prisma/client-runtime-utils").Decimal;
        lastDailyReset: Date;
        lastMonthlyReset: Date;
    }>;
    addPhone(id: string, tenantId: string, body: {
        phone: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        tenantId: string;
        customerId: string;
        phone: string;
        isPrimary: boolean;
    }>;
    removePhone(phoneId: string): Promise<{
        id: string;
        createdAt: Date;
        tenantId: string;
        customerId: string;
        phone: string;
        isPrimary: boolean;
    }>;
    statement(id: string): Promise<({
        entries: {
            id: string;
            createdAt: Date;
            description: string | null;
            transactionId: string;
            accountId: string;
            entryType: import("@prisma/client").$Enums.EntryType;
            amount: import("@prisma/client-runtime-utils").Decimal;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        status: import("@prisma/client").$Enums.TransactionStatus;
        reference: string;
        description: string | null;
        transactionDate: Date;
        createdById: string | null;
        customerId: string | null;
        shiftId: string | null;
    })[]>;
}
