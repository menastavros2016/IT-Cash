import { PrismaService } from '../prisma/prisma.service';
export declare class CustomerService {
    private prisma;
    constructor(prisma: PrismaService);
    search(tenantId: string, query?: string): Promise<({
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
    findById(id: string): Promise<({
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
    findByPhone(tenantId: string, phone: string): Promise<{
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
    } | null>;
    create(tenantId: string, data: {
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
    update(id: string, data: {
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
    addPhone(customerId: string, tenantId: string, phone: string): Promise<{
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
    findOrCreate(tenantId: string, data: {
        name: string;
        phone: string;
    }): Promise<{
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
    getStatement(customerId: string): Promise<({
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
