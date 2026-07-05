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
exports.ShiftService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ShiftService = class ShiftService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async openShift(tenantId, userId, openingBalance) {
        const openShift = await this.prisma.shift.findFirst({
            where: { tenantId, userId, status: 'OPEN' },
        });
        if (openShift) {
            throw new common_1.BadRequestException('You already have an open shift');
        }
        return this.prisma.shift.create({
            data: { tenantId, userId, openingBalance, status: 'OPEN' },
        });
    }
    async closeShift(tenantId, userId, closingBalance, notes) {
        const shift = await this.prisma.shift.findFirst({
            where: { tenantId, userId, status: 'OPEN' },
        });
        if (!shift) {
            throw new common_1.NotFoundException('No open shift found');
        }
        return this.prisma.shift.update({
            where: { id: shift.id },
            data: {
                status: 'CLOSED',
                closedAt: new Date(),
                closingBalance,
                notes,
            },
        });
    }
    async getCurrentShift(tenantId, userId) {
        const shift = await this.prisma.shift.findFirst({
            where: { tenantId, userId, status: 'OPEN' },
        });
        if (!shift)
            return null;
        return this.enrichShift(shift);
    }
    async getShifts(tenantId, skip = 0, take = 50) {
        const shifts = await this.prisma.shift.findMany({
            where: { tenantId },
            include: { user: { select: { id: true, name: true, email: true } } },
            orderBy: { createdAt: 'desc' },
            skip,
            take,
        });
        return Promise.all(shifts.map((s) => this.enrichShift(s)));
    }
    async computeBalance(shiftId) {
        const transactions = await this.prisma.transaction.findMany({
            where: { shiftId },
            select: { reference: true, entries: { select: { amount: true, entryType: true, account: { select: { code: true, type: true } } } } },
        });
        let totalDeposits = 0;
        let totalWithdrawals = 0;
        let totalCommission = 0;
        let totalTransactions = 0;
        for (const tx of transactions) {
            totalTransactions++;
            const debitEntries = tx.entries.filter((e) => e.entryType === 'DEBIT');
            const creditEntries = tx.entries.filter((e) => e.entryType === 'CREDIT');
            if (tx.reference?.startsWith('SEND-')) {
                const clearingDebits = debitEntries.filter((e) => e.account?.type === 'CUSTOMER_TRANSACTIONS');
                const cashIn = clearingDebits.reduce((s, e) => s + (e.amount?.toNumber ? e.amount.toNumber() : Number(e.amount || 0)), 0);
                totalDeposits += cashIn;
            }
            else if (tx.reference?.startsWith('RECV-')) {
                const clearingCredits = creditEntries.filter((e) => e.account?.type === 'CUSTOMER_TRANSACTIONS');
                const cashOut = clearingCredits.reduce((s, e) => s + (e.amount?.toNumber ? e.amount.toNumber() : Number(e.amount || 0)), 0);
                totalWithdrawals += cashOut;
            }
            const commEntry = creditEntries.find((e) => e.account?.code === 'COMMISSION');
            if (commEntry)
                totalCommission += commEntry.amount?.toNumber ? commEntry.amount.toNumber() : Number(commEntry.amount || 0);
        }
        return { totalDeposits, totalWithdrawals, totalCommission, totalTransactions };
    }
    async enrichShift(shift) {
        const { totalDeposits, totalWithdrawals, totalCommission, totalTransactions } = await this.computeBalance(shift.id);
        const opening = shift.openingBalance?.toNumber ? shift.openingBalance.toNumber() : Number(shift.openingBalance || 0);
        return {
            ...shift,
            openingBalance: opening,
            closingBalance: shift.closingBalance?.toNumber ? shift.closingBalance.toNumber() : shift.closingBalance ? Number(shift.closingBalance) : null,
            currentBalance: shift.status === 'OPEN' ? opening + totalDeposits - totalWithdrawals : null,
            totalDeposits,
            totalWithdrawals,
            totalCommission,
            totalTransactions,
        };
    }
};
exports.ShiftService = ShiftService;
exports.ShiftService = ShiftService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ShiftService);
//# sourceMappingURL=shift.service.js.map