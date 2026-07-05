import { PrismaService } from '../prisma/prisma.service';
export declare class FraudDetectionService {
    private prisma;
    constructor(prisma: PrismaService);
    analyzeTransaction(tenantId: string, transactionId: string): Promise<{
        ruleName: string;
        severity: string;
        description: string;
    }[]>;
    getAlerts(tenantId: string, skip?: number, take?: number): Promise<({
        transaction: {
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
        };
    } & {
        id: string;
        createdAt: Date;
        tenantId: string;
        description: string | null;
        transactionId: string;
        ruleName: string;
        severity: string;
        resolved: boolean;
        resolvedAt: Date | null;
    })[]>;
    resolveAlert(tenantId: string, alertId: string): Promise<import("@prisma/client").Prisma.BatchPayload>;
}
