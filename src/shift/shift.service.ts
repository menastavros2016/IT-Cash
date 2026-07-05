import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ShiftService {
  constructor(private prisma: PrismaService) {}

  async openShift(tenantId: string, userId: string, openingBalance: number) {
    const openShift = await this.prisma.shift.findFirst({
      where: { tenantId, userId, status: 'OPEN' },
    });
    if (openShift) {
      throw new BadRequestException('You already have an open shift');
    }

    return this.prisma.shift.create({
      data: { tenantId, userId, openingBalance, status: 'OPEN' },
    });
  }

  async closeShift(tenantId: string, userId: string, closingBalance: number, notes?: string) {
    const shift = await this.prisma.shift.findFirst({
      where: { tenantId, userId, status: 'OPEN' },
    });
    if (!shift) {
      throw new NotFoundException('No open shift found');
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

  async getCurrentShift(tenantId: string, userId: string) {
    const shift = await this.prisma.shift.findFirst({
      where: { tenantId, userId, status: 'OPEN' },
    });
    if (!shift) return null;
    return this.enrichShift(shift);
  }

  async getShifts(tenantId: string, skip = 0, take = 50) {
    const shifts = await this.prisma.shift.findMany({
      where: { tenantId },
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
    return Promise.all(shifts.map((s) => this.enrichShift(s)));
  }

  async computeBalance(shiftId: string) {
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
      const debitEntries = tx.entries.filter((e: any) => e.entryType === 'DEBIT');
      const creditEntries = tx.entries.filter((e: any) => e.entryType === 'CREDIT');
      if (tx.reference?.startsWith('SEND-')) {
        const clearingDebits = debitEntries.filter((e: any) => e.account?.type === 'CUSTOMER_TRANSACTIONS');
        const cashIn = clearingDebits.reduce((s: number, e: any) => s + (e.amount?.toNumber ? e.amount.toNumber() : Number(e.amount || 0)), 0);
        totalDeposits += cashIn;
      } else if (tx.reference?.startsWith('RECV-')) {
        const clearingCredits = creditEntries.filter((e: any) => e.account?.type === 'CUSTOMER_TRANSACTIONS');
        const cashOut = clearingCredits.reduce((s: number, e: any) => s + (e.amount?.toNumber ? e.amount.toNumber() : Number(e.amount || 0)), 0);
        totalWithdrawals += cashOut;
      }
      const commEntry = creditEntries.find((e: any) => e.account?.code === 'COMMISSION');
      if (commEntry) totalCommission += commEntry.amount?.toNumber ? commEntry.amount.toNumber() : Number(commEntry.amount || 0);
    }

    return { totalDeposits, totalWithdrawals, totalCommission, totalTransactions };
  }

  private async enrichShift(shift: any) {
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
}