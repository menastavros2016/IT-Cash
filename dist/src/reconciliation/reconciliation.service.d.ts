import { PrismaService } from '../prisma/prisma.service';
export declare class ReconciliationService {
    private prisma;
    constructor(prisma: PrismaService);
    reconcile(tenantId: string, accountId: string, actualBalance: number, notes?: string): Promise<{
        id: string;
        createdAt: Date;
        tenantId: string;
        notes: string | null;
        accountId: string;
        expectedBalance: import("@prisma/client-runtime-utils").Decimal;
        actualBalance: import("@prisma/client-runtime-utils").Decimal;
        difference: import("@prisma/client-runtime-utils").Decimal;
        reconciledAt: Date;
    }>;
    getReconciliations(tenantId: string, skip?: number, take?: number): Promise<({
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
        tenantId: string;
        notes: string | null;
        accountId: string;
        expectedBalance: import("@prisma/client-runtime-utils").Decimal;
        actualBalance: import("@prisma/client-runtime-utils").Decimal;
        difference: import("@prisma/client-runtime-utils").Decimal;
        reconciledAt: Date;
    })[]>;
}
