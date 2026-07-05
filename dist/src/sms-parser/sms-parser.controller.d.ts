import { PrismaService } from '../prisma/prisma.service';
import { SmsParserService } from './sms-parser.service';
export declare class SmsParserController {
    private smsParserService;
    private prisma;
    constructor(smsParserService: SmsParserService, prisma: PrismaService);
    parse(message: string, sender: string, tenantCode: string): Promise<{
        smsLogId: string;
        transactionId: string;
        provider: string;
        amount: number;
        type: "DEPOSIT" | "WITHDRAWAL";
    }>;
    getLogs(tenantId: string, skip?: string, take?: string): Promise<{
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
