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
exports.FraudDetectionService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let FraudDetectionService = class FraudDetectionService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async analyzeTransaction(tenantId, transactionId) {
        const tx = await this.prisma.transaction.findFirst({
            where: { id: transactionId, tenantId },
            include: { entries: true },
        });
        if (!tx)
            return [];
        const alerts = [];
        const recentTxCount = await this.prisma.transaction.count({
            where: {
                tenantId,
                createdAt: { gte: new Date(Date.now() - 5 * 60 * 1000) },
            },
        });
        if (recentTxCount > 10) {
            alerts.push({
                ruleName: 'HIGH_FREQUENCY',
                severity: 'MEDIUM',
                description: `High transaction frequency: ${recentTxCount} transactions in last 5 minutes`,
            });
        }
        for (const entry of tx.entries) {
            if (entry.amount.toNumber() > 10000) {
                alerts.push({
                    ruleName: 'LARGE_AMOUNT',
                    severity: 'HIGH',
                    description: `Large transaction: ${entry.amount} EGP on account ${entry.accountId}`,
                });
            }
        }
        if (alerts.length > 0) {
            await this.prisma.fraudAlert.createMany({
                data: alerts.map((a) => ({
                    tenantId,
                    transactionId,
                    ruleName: a.ruleName,
                    severity: a.severity,
                    description: a.description,
                })),
            });
        }
        return alerts;
    }
    async getAlerts(tenantId, skip = 0, take = 50) {
        return this.prisma.fraudAlert.findMany({
            where: { tenantId },
            include: { transaction: true },
            orderBy: { createdAt: 'desc' },
            skip,
            take,
        });
    }
    async resolveAlert(tenantId, alertId) {
        return this.prisma.fraudAlert.updateMany({
            where: { id: alertId, tenantId },
            data: { resolved: true, resolvedAt: new Date() },
        });
    }
};
exports.FraudDetectionService = FraudDetectionService;
exports.FraudDetectionService = FraudDetectionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FraudDetectionService);
//# sourceMappingURL=fraud-detection.service.js.map