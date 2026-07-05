import { PrismaService } from '../prisma/prisma.service';
import { EntryType } from '@prisma/client';
interface EntryInput {
    accountId: string;
    entryType: EntryType;
    amount: number;
    description?: string;
}
export declare class LedgerService {
    private prisma;
    constructor(prisma: PrismaService);
    getOpenShift(tenantId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        status: import("@prisma/client").$Enums.ShiftStatus;
        userId: string;
        openedAt: Date;
        closedAt: Date | null;
        openingBalance: import("@prisma/client-runtime-utils").Decimal;
        closingBalance: import("@prisma/client-runtime-utils").Decimal | null;
        notes: string | null;
    }>;
    getShiftCashBalance(shiftId: string): Promise<{
        opening: number;
        cashOut: number;
        cashIn: number;
        totalCommission: number;
        currentCash: number;
    }>;
    createTransaction(tenantId: string, reference: string, description: string | undefined, entries: EntryInput[], createdById?: string, customerId?: string, shiftId?: string): Promise<{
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
    }>;
    getAccountBalance(tenantId: string, accountId: string): Promise<{
        accountId: string;
        accountName: string;
        accountType: import("@prisma/client").$Enums.AccountType;
        totalDebits: number;
        totalCredits: number;
        balance: number;
    }>;
    getTransactions(tenantId: string, skip?: number, take?: number): Promise<({
        customer: {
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
        } | null;
        entries: ({
            account: {
                id: string;
                code: string;
                name: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                tenantId: string;
                type: import("@prisma/client").$Enums.AccountType;
                walletId: string | null;
                imageUrl: string | null;
                color: string | null;
                minBalance: import("@prisma/client-runtime-utils").Decimal | null;
                maxBalance: import("@prisma/client-runtime-utils").Decimal | null;
            };
        } & {
            id: string;
            createdAt: Date;
            description: string | null;
            transactionId: string;
            accountId: string;
            entryType: import("@prisma/client").$Enums.EntryType;
            amount: import("@prisma/client-runtime-utils").Decimal;
        })[];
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
    getTransaction(tenantId: string, id: string): Promise<{
        customer: {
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
        } | null;
        entries: ({
            account: {
                id: string;
                code: string;
                name: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                tenantId: string;
                type: import("@prisma/client").$Enums.AccountType;
                walletId: string | null;
                imageUrl: string | null;
                color: string | null;
                minBalance: import("@prisma/client-runtime-utils").Decimal | null;
                maxBalance: import("@prisma/client-runtime-utils").Decimal | null;
            };
        } & {
            id: string;
            createdAt: Date;
            description: string | null;
            transactionId: string;
            accountId: string;
            entryType: import("@prisma/client").$Enums.EntryType;
            amount: import("@prisma/client-runtime-utils").Decimal;
        })[];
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
    }>;
    deleteTransaction(tenantId: string, id: string): Promise<{
        message: string;
    }>;
    reverseTransaction(tenantId: string, transactionId: string, description: string, shiftId: string, userId: string): Promise<{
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
    }>;
}
export {};
