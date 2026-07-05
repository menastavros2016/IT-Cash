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
exports.ReconciliationService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ReconciliationService = class ReconciliationService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async reconcile(tenantId, accountId, actualBalance, notes) {
        const account = await this.prisma.account.findFirst({
            where: { id: accountId, tenantId },
        });
        if (!account)
            throw new common_1.NotFoundException('Account not found');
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
        const expectedBalance = debits - credits;
        const difference = actualBalance - expectedBalance;
        return this.prisma.reconciliation.create({
            data: {
                tenantId,
                accountId,
                expectedBalance,
                actualBalance,
                difference,
                notes,
            },
        });
    }
    async getReconciliations(tenantId, skip = 0, take = 50) {
        return this.prisma.reconciliation.findMany({
            where: { tenantId },
            include: { account: true },
            orderBy: { createdAt: 'desc' },
            skip,
            take,
        });
    }
};
exports.ReconciliationService = ReconciliationService;
exports.ReconciliationService = ReconciliationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReconciliationService);
//# sourceMappingURL=reconciliation.service.js.map