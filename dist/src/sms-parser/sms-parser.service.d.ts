import { PrismaService } from '../prisma/prisma.service';
import { LedgerService } from '../ledger/ledger.service';
export declare class SmsParserService {
    private prisma;
    private ledgerService;
    private patterns;
    constructor(prisma: PrismaService, ledgerService: LedgerService);
    parse(rawMessage: string, sender: string | undefined, tenantId: string): Promise<{
        smsLogId: string;
        transactionId: string;
        provider: string;
        amount: number;
        type: "DEPOSIT" | "WITHDRAWAL";
    }>;
    getSmsLogs(tenantId: string, skip?: number, take?: number): Promise<{
        error: string | null;
        id: string;
        createdAt: Date;
        tenantId: string;
        transactionId: string | null;
        accountId: string | null;
        amount: import("@prisma/client-runtime-utils").Decimal | null;
        rawMessage: string;
        sender: string | null;
        receivedAt: Date;
        parsed: boolean;
    }[]>;
}
