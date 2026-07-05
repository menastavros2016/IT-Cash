import { PrismaService } from '../prisma/prisma.service';
export declare class ShiftService {
    private prisma;
    constructor(prisma: PrismaService);
    openShift(tenantId: string, userId: string, openingBalance: number): Promise<{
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
    closeShift(tenantId: string, userId: string, closingBalance: number, notes?: string): Promise<{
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
    getCurrentShift(tenantId: string, userId: string): Promise<any>;
    getShifts(tenantId: string, skip?: number, take?: number): Promise<any[]>;
    computeBalance(shiftId: string): Promise<{
        totalDeposits: number;
        totalWithdrawals: number;
        totalCommission: number;
        totalTransactions: number;
    }>;
    private enrichShift;
}
