import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReconciliationService {
  constructor(private prisma: PrismaService) {}

  async reconcile(tenantId: string, accountId: string, actualBalance: number, notes?: string) {
    const account = await this.prisma.account.findFirst({
      where: { id: accountId, tenantId },
    });
    if (!account) throw new NotFoundException('Account not found');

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

  async getReconciliations(tenantId: string, skip = 0, take = 50) {
    return this.prisma.reconciliation.findMany({
      where: { tenantId },
      include: { account: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
  }
}
