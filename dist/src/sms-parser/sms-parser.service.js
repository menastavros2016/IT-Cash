"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SmsParserService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const ledger_service_1 = require("../ledger/ledger.service");
let SmsParserService = class SmsParserService {
    prisma;
    ledgerService;
    patterns = [
        {
            name: 'Vodafone Cash',
            regex: /تم\s+إيداع\s+([\d,]+\.?\d*)\s+جنيه\s+فى\s+محفظتك\s+(من\s+[\dX*]+)?/i,
            type: 'DEPOSIT',
            provider: 'WALLET_VODAFONE_CASH',
        },
        {
            name: 'Vodafone Cash Withdraw',
            regex: /تم\s+خصم\s+([\d,]+\.?\d*)\s+جنيه\s+من\s+محفظتك\s+(إلى\s+[\dX*]+)?/i,
            type: 'WITHDRAWAL',
            provider: 'WALLET_VODAFONE_CASH',
        },
        {
            name: 'Orange Cash',
            regex: /Orange\s+Cash[:\s]*([\d,]+\.?\d*)\s+EGP\s+(deposited|withdrawn)/i,
            type: 'DEPOSIT',
            provider: 'WALLET_ORANGE_CASH',
        },
        {
            name: 'Etisalat Cash',
            regex: /Etisalat\s+Cash[:\s]*([\d,]+\.?\d*)\s+(قيد|خصم)/i,
            type: 'DEPOSIT',
            provider: 'WALLET_ETISALAT_CASH',
        },
        {
            name: 'We Pay',
            regex: /We\s*Pay[:\s]*([\d,]+\.?\d*)\s+EGP/i,
            type: 'DEPOSIT',
            provider: 'WALLET_WE_PAY',
        },
    ];
    constructor(prisma, ledgerService) {
        this.prisma = prisma;
        this.ledgerService = ledgerService;
    }
    async parse(rawMessage, sender, tenantId) {
        const smsLog = await this.prisma.smsLog.create({
            data: { tenantId, rawMessage, sender },
        });
        for (const pattern of this.patterns) {
            const match = rawMessage.match(pattern.regex);
            if (match) {
                const amountStr = match[1].replace(/,/g, '');
                const amount = parseFloat(amountStr);
                if (isNaN(amount) || amount <= 0) {
                    await this.prisma.smsLog.update({
                        where: { id: smsLog.id },
                        data: { parsed: false, error: 'Invalid amount parsed' },
                    });
                    throw new common_1.BadRequestException('Invalid amount in SMS');
                }
                const account = await this.prisma.account.findFirst({
                    where: { tenantId, type: pattern.provider, isActive: true },
                });
                if (!account) {
                    await this.prisma.smsLog.update({
                        where: { id: smsLog.id },
                        data: { parsed: false, error: `No account found for ${pattern.provider}` },
                    });
                    throw new common_1.BadRequestException(`No account configured for ${pattern.name}`);
                }
                const cashDrawer = await this.prisma.account.findFirst({
                    where: { tenantId, type: 'CASH_DRAWER', isActive: true },
                });
                const reference = `SMS-${smsLog.id}-${Date.now()}`;
                const description = `SMS transaction: ${pattern.name} - ${amount} EGP`;
                const entries = pattern.type === 'DEPOSIT'
                    ? [
                        { accountId: account.id, entryType: 'DEBIT', amount, description: `Deposit to ${pattern.name}` },
                        { accountId: cashDrawer.id, entryType: 'CREDIT', amount, description: `Cash received from ${pattern.name}` },
                    ]
                    : [
                        { accountId: cashDrawer.id, entryType: 'DEBIT', amount, description: `Cash paid to ${pattern.name}` },
                        { accountId: account.id, entryType: 'CREDIT', amount, description: `Withdrawal from ${pattern.name}` },
                    ];
                const transaction = await this.ledgerService.createTransaction(tenantId, reference, description, entries);
                await this.prisma.smsLog.update({
                    where: { id: smsLog.id },
                    data: {
                        parsed: true,
                        accountId: account.id,
                        amount,
                        transactionId: transaction.id,
                    },
                });
                return {
                    smsLogId: smsLog.id,
                    transactionId: transaction.id,
                    provider: pattern.name,
                    amount,
                    type: pattern.type,
                };
            }
        }
        await this.prisma.smsLog.update({
            where: { id: smsLog.id },
            data: { parsed: false, error: 'No matching pattern found' },
        });
        throw new common_1.BadRequestException('Unrecognized SMS format');
    }
    async getSmsLogs(tenantId, skip = 0, take = 50) {
        return this.prisma.smsLog.findMany({
            where: { tenantId },
            orderBy: { createdAt: 'desc' },
            skip,
            take,
        });
    }
};
exports.SmsParserService = SmsParserService;
exports.SmsParserService = SmsParserService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        ledger_service_1.LedgerService])
], SmsParserService);
//# sourceMappingURL=sms-parser.service.js.map