import { PrismaService } from '../prisma/prisma.service';
import { LedgerService } from './ledger.service';
import { SettingsService } from '../settings/settings.service';
import { CustomerService } from '../customer/customer.service';
import { NotificationService } from '../notification/notification.service';
export declare class LedgerController {
    private ledgerService;
    private prisma;
    private settings;
    private customerService;
    private notificationService;
    constructor(ledgerService: LedgerService, prisma: PrismaService, settings: SettingsService, customerService: CustomerService, notificationService: NotificationService);
    getAccounts(tenantId: string): import("@prisma/client").Prisma.PrismaPromise<{
        id: string;
        code: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        type: import("@prisma/client").$Enums.AccountType;
        walletId: string | null;
        color: string | null;
        minBalance: import("@prisma/client-runtime-utils").Decimal | null;
        maxBalance: import("@prisma/client-runtime-utils").Decimal | null;
    }[]>;
    getAccount(tenantId: string, id: string): Promise<{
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
    }>;
    getAccountImage(tenantId: string, id: string): Promise<{
        imageUrl: string | null;
    }>;
    createAccount(tenantId: string, body: {
        name: string;
        code: string;
        type: string;
        walletId?: string;
        imageUrl?: string;
        color?: string;
    }): import("@prisma/client").Prisma.Prisma__AccountClient<{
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
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    updateAccount(tenantId: string, id: string, body: {
        name?: string;
        isActive?: boolean;
        color?: string;
        walletId?: string;
        imageUrl?: string;
    }): Promise<{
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
    } | null>;
    deactivateAccount(tenantId: string, id: string): Promise<{
        message: string;
    }>;
    getTodayMovements(tenantId: string, id: string): Promise<{
        todayDebits: number;
        todayCredits: number;
        todayTransactions: number;
    }>;
    setCommission(tenantId: string, id: string, body: {
        type: string;
        tiers: any[];
    }): Promise<{
        id: string;
        updatedAt: Date;
        tenantId: string;
        key: string;
        value: import("@prisma/client/runtime/client").JsonValue;
    }>;
    setLimits(tenantId: string, id: string, body: Record<string, any>): Promise<{
        id: string;
        updatedAt: Date;
        tenantId: string;
        key: string;
        value: import("@prisma/client/runtime/client").JsonValue;
    }>;
    setNetworkFee(tenantId: string, id: string, body: {
        type: string;
        value: number;
    }): Promise<{
        id: string;
        updatedAt: Date;
        tenantId: string;
        key: string;
        value: import("@prisma/client/runtime/client").JsonValue;
    }>;
    getAccountSettings(tenantId: string, id: string): Promise<{
        commission_withdrawal: any;
        commission_deposit: any;
        commission_network_same: any;
        commission_network_cross: any;
        limits: any;
        networkFee: any;
    }>;
    private ensureClearingAccount;
    private ensureCommissionAccount;
    private ensureReceivableAccount;
    sendToCustomer(tenantId: string, walletAccountId: string, amount: number, customerPhone: string, customerName: string, description: string, commission: number, drawerSource: string, req: any): Promise<{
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
    receiveFromCustomer(tenantId: string, walletAccountId: string, amount: number, customerPhone: string, customerName: string, description: string, commission: number, drawerSource: string, req: any): Promise<{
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
    sendToCustomerMulti(tenantId: string, entries: {
        walletAccountId: string;
        amount: number;
    }[], customerPhone: string, customerName: string, description: string, commission: number, drawerSource: string, req: any): Promise<{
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
    creditSend(tenantId: string, walletAccountId: string, customerId: string, amount: number, description: string, commission: number, req: any): Promise<{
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
    creditPayment(tenantId: string, walletAccountId: string, customerId: string, amount: number, description: string, commission: number, req: any): Promise<{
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
    setWalletLimits(tenantId: string, accountId: string, minBalance: number | null, maxBalance: number | null): Promise<{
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
    }>;
    simpleTransfer(tenantId: string, fromAccountId: string, toAccountId: string, amount: number, description: string, reference: string, req: any): Promise<{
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
    createTransaction(tenantId: string, reference: string, description: string, entries: {
        accountId: string;
        entryType: string;
        amount: number;
        description?: string;
    }[], req: any): Promise<{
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
    getTransactions(tenantId: string, skip?: string, take?: string): Promise<({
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
    reverseTransaction(tenantId: string, id: string, description: string, req: any): Promise<{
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
    getBalance(tenantId: string, accountId: string): Promise<{
        accountId: string;
        accountName: string;
        accountType: import("@prisma/client").$Enums.AccountType;
        totalDebits: number;
        totalCredits: number;
        balance: number;
    }>;
    getBalancesReport(tenantId: string): Promise<any[]>;
    getStatement(tenantId: string, accountId: string, from?: string, to?: string): Promise<{
        account: {
            id: string;
            name: string;
            type: import("@prisma/client").$Enums.AccountType;
        };
        openingBalance: number;
        from: string | null;
        to: string | null;
        items: {
            date: Date;
            reference: string;
            description: string | null;
            debit: number;
            credit: number;
            balance: number;
            customer: {
                name: string;
            } | null;
        }[];
    }>;
    clearData(tenantId: string): Promise<{
        message: string;
    }>;
    getCommissionReport(tenantId: string, from?: string, to?: string, accountId?: string, customerId?: string): Promise<{
        entries: {
            id: string;
            amount: number;
            description: string | null;
            createdAt: Date;
            transaction: {
                id: string;
                reference: string;
                description: string | null;
            };
            customer: {
                id: string;
                name: string;
            } | null;
            accountName: string;
        }[];
        totalCommission: number;
        from: string | null;
        to: string | null;
    }>;
}
