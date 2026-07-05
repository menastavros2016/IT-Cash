import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FraudDetectionService {
  constructor(private prisma: PrismaService) {}

  async analyzeTransaction(tenantId: string, transactionId: string) {
    const tx = await this.prisma.transaction.findFirst({
      where: { id: transactionId, tenantId },
      include: { entries: true },
    });
    if (!tx) return [];

    const alerts: { ruleName: string; severity: string; description: string }[] = [];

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

  async getAlerts(tenantId: string, skip = 0, take = 50) {
    return this.prisma.fraudAlert.findMany({
      where: { tenantId },
      include: { transaction: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
  }

  async resolveAlert(tenantId: string, alertId: string) {
    return this.prisma.fraudAlert.updateMany({
      where: { id: alertId, tenantId },
      data: { resolved: true, resolvedAt: new Date() },
    });
  }
}
