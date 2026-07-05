import { FraudDetectionService } from './fraud-detection.service';
export declare class FraudDetectionController {
    private fraudService;
    constructor(fraudService: FraudDetectionService);
    analyze(tenantId: string, transactionId: string): Promise<{
        ruleName: string;
        severity: string;
        description: string;
    }[]>;
    getAlerts(tenantId: string, skip?: string, take?: string): Promise<({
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
    resolve(tenantId: string, id: string): Promise<import("@prisma/client").Prisma.BatchPayload>;
}
