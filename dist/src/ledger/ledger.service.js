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
exports.LedgerService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let LedgerService = class LedgerService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getOpenShift(tenantId, userId) {
        const shift = await this.prisma.shift.findFirst({
            where: { tenantId, userId, status: 'OPEN' },
        });
        if (!shift) {
            throw new common_1.ForbiddenException('يجب فتح وردية أولاً');
        }
        return shift;
    }
    async getShiftCashBalance(shiftId) {
        const shift = await this.prisma.shift.findUnique({ where: { id: shiftId }, include: { tenant: true } });
        if (!shift)
            throw new common_1.NotFoundException('Shift not found');
        const opening = shift.openingBalance?.toNumber ? shift.openingBalance.toNumber() : Number(shift.openingBalance || 0);
        const transactions = await this.prisma.transaction.findMany({
            where: { shiftId },
            select: { reference: true, entries: { select: { amount: true, entryType: true, account: { select: { code: true, type: true } } } } },
        });
        let cashOut = 0, cashIn = 0;
        let totalCommission = 0;
        for (const tx of transactions) {
            const debitEntries = tx.entries.filter(e => e.entryType === 'DEBIT');
            const creditEntries = tx.entries.filter(e => e.entryType === 'CREDIT');
            if (tx.reference?.startsWith('SEND-')) {
                const clearingDebits = debitEntries.filter(e => e.account?.type === 'CUSTOMER_TRANSACTIONS');
                const debitSum = clearingDebits.reduce((s, e) => s + (e.amount?.toNumber ? e.amount.toNumber() : Number(e.amount || 0)), 0);
                cashIn += debitSum;
            }
            else if (tx.reference?.startsWith('RECV-')) {
                const clearingCredits = creditEntries.filter(e => e.account?.type === 'CUSTOMER_TRANSACTIONS');
                const creditSum = clearingCredits.reduce((s, e) => s + (e.amount?.toNumber ? e.amount.toNumber() : Number(e.amount || 0)), 0);
                cashOut += creditSum;
            }
            const commEntry = creditEntries.find(e => e.account?.code === 'COMMISSION');
            if (commEntry)
                totalCommission += commEntry.amount?.toNumber ? commEntry.amount.toNumber() : Number(commEntry.amount || 0);
        }
        return { opening, cashOut, cashIn, totalCommission, currentCash: opening - cashOut + cashIn };
    }
    async createTransaction(tenantId, reference, description, entries, createdById, customerId, shiftId) {
        if (entries.length < 2) {
            throw new common_1.BadRequestException('Transaction must have at least 2 entries');
        }
        const debitTotal = entries
            .filter((e) => e.entryType === 'DEBIT')
            .reduce((sum, e) => sum + e.amount, 0);
        const creditTotal = entries
            .filter((e) => e.entryType === 'CREDIT')
            .reduce((sum, e) => sum + e.amount, 0);
        if (Math.abs(debitTotal - creditTotal) > 0.01) {
            throw new common_1.BadRequestException(`Unbalanced transaction: DEBIT=${debitTotal}, CREDIT=${creditTotal}`);
        }
        const existing = await this.prisma.transaction.findUnique({ where: { reference } });
        if (existing) {
            throw new common_1.BadRequestException(`Transaction with reference "${reference}" already exists`);
        }
        const accountIds = entries.map((e) => e.accountId);
        const accounts = await this.prisma.account.findMany({
            where: { id: { in: accountIds }, tenantId, isActive: true },
        });
        if (accounts.length !== new Set(accountIds).size) {
            throw new common_1.BadRequestException('One or more accounts not found or inactive');
        }
        return this.prisma.transaction.create({
            data: {
                tenantId,
                reference,
                description,
                createdById,
                customerId,
                shiftId,
                entries: {
                    create: entries.map((e) => ({
                        accountId: e.accountId,
                        entryType: e.entryType,
                        amount: e.amount,
                        description: e.description,
                    })),
                },
            },
            include: { entries: true },
        });
    }
    async getAccountBalance(tenantId, accountId) {
        const account = await this.prisma.account.findFirst({
            where: { id: accountId, tenantId },
        });
        if (!account)
            throw new common_1.NotFoundException('Account not found');
        const result = await this.prisma.ledgerEntry.aggregate({
            where: { accountId },
            _sum: { amount: true },
        });
        const totalCredits = result._sum.amount?.toNumber() || 0;
        const totalDebits = result._sum.amount?.toNumber() || 0;
        const debitSum = await this.prisma.ledgerEntry.aggregate({
            where: { accountId, entryType: 'DEBIT' },
            _sum: { amount: true },
        });
        const creditSum = await this.prisma.ledgerEntry.aggregate({
            where: { accountId, entryType: 'CREDIT' },
            _sum: { amount: true },
        });
        const debits = debitSum._sum.amount?.toNumber() || 0;
        const credits = creditSum._sum.amount?.toNumber() || 0;
        return {
            accountId,
            accountName: account.name,
            accountType: account.type,
            totalDebits: debits,
            totalCredits: credits,
            balance: debits - credits,
        };
    }
    async getTransactions(tenantId, skip = 0, take = 50) {
        return this.prisma.transaction.findMany({
            where: { tenantId },
            include: { entries: { include: { account: true } }, customer: true },
            orderBy: { createdAt: 'desc' },
            skip,
            take,
        });
    }
    async getTransaction(tenantId, id) {
        const tx = await this.prisma.transaction.findFirst({
            where: { id, tenantId },
            include: { entries: { include: { account: true } }, customer: true },
        });
        if (!tx)
            throw new common_1.NotFoundException('Transaction not found');
        return tx;
    }
    async deleteTransaction(tenantId, id) {
        const tx = await this.prisma.transaction.findFirst({
            where: { id, tenantId },
        });
        if (!tx)
            throw new common_1.NotFoundException('Transaction not found');
        await this.prisma.ledgerEntry.deleteMany({ where: { transactionId: id } });
        await this.prisma.transaction.delete({ where: { id } });
        return { message: 'Transaction deleted' };
    }
    async reverseTransaction(tenantId, transactionId, description, shiftId, userId) {
        const original = await this.prisma.transaction.findFirst({
            where: { id: transactionId, tenantId },
            include: { entries: true },
        });
        if (!original)
            throw new common_1.NotFoundException('Transaction not found');
        const reversedEntries = original.entries.map((e) => ({
            accountId: e.accountId,
            entryType: e.entryType === 'DEBIT' ? 'CREDIT' : 'DEBIT',
            amount: e.amount,
            description: `عكس: ${e.description || ''}`,
        }));
        return this.prisma.transaction.create({
            data: {
                tenantId,
                reference: `REV-${Date.now()}`,
                description: description || `عكس معاملة ${original.reference}`,
                createdById: userId,
                shiftId,
                entries: { create: reversedEntries },
            },
            include: { entries: true },
        });
    }
};
exports.LedgerService = LedgerService;
exports.LedgerService = LedgerService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LedgerService);
//# sourceMappingURL=ledger.service.js.map