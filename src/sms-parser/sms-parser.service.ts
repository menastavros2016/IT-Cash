import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LedgerService } from '../ledger/ledger.service';

interface ParsedSms {
  provider: string;
  amount: number;
  type: 'DEPOSIT' | 'WITHDRAWAL';
  sender?: string;
  confidence: number;
}

@Injectable()
export class SmsParserService {
  private patterns = [
    {
      name: 'Vodafone Cash',
      regex: /تم\s+إيداع\s+([\d,]+\.?\d*)\s+جنيه\s+فى\s+محفظتك\s+(من\s+[\dX*]+)?/i,
      type: 'DEPOSIT' as const,
      provider: 'WALLET_VODAFONE_CASH',
    },
    {
      name: 'Vodafone Cash Withdraw',
      regex: /تم\s+خصم\s+([\d,]+\.?\d*)\s+جنيه\s+من\s+محفظتك\s+(إلى\s+[\dX*]+)?/i,
      type: 'WITHDRAWAL' as const,
      provider: 'WALLET_VODAFONE_CASH',
    },
    {
      name: 'Orange Cash',
      regex: /Orange\s+Cash[:\s]*([\d,]+\.?\d*)\s+EGP\s+(deposited|withdrawn)/i,
      type: 'DEPOSIT' as const,
      provider: 'WALLET_ORANGE_CASH',
    },
    {
      name: 'Etisalat Cash',
      regex: /Etisalat\s+Cash[:\s]*([\d,]+\.?\d*)\s+(قيد|خصم)/i,
      type: 'DEPOSIT' as const,
      provider: 'WALLET_ETISALAT_CASH',
    },
    {
      name: 'We Pay',
      regex: /We\s*Pay[:\s]*([\d,]+\.?\d*)\s+EGP/i,
      type: 'DEPOSIT' as const,
      provider: 'WALLET_WE_PAY',
    },
  ];

  constructor(
    private prisma: PrismaService,
    private ledgerService: LedgerService,
  ) {}

  async parse(rawMessage: string, sender: string | undefined, tenantId: string) {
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
          throw new BadRequestException('Invalid amount in SMS');
        }

        const account = await this.prisma.account.findFirst({
          where: { tenantId, type: pattern.provider as any, isActive: true },
        });

        if (!account) {
          await this.prisma.smsLog.update({
            where: { id: smsLog.id },
            data: { parsed: false, error: `No account found for ${pattern.provider}` },
          });
          throw new BadRequestException(`No account configured for ${pattern.name}`);
        }

        const cashDrawer = await this.prisma.account.findFirst({
          where: { tenantId, type: 'CASH_DRAWER', isActive: true },
        });

        const reference = `SMS-${smsLog.id}-${Date.now()}`;
        const description = `SMS transaction: ${pattern.name} - ${amount} EGP`;

        const entries = pattern.type === 'DEPOSIT'
          ? [
              { accountId: account.id, entryType: 'DEBIT' as const, amount, description: `Deposit to ${pattern.name}` },
              { accountId: cashDrawer!.id, entryType: 'CREDIT' as const, amount, description: `Cash received from ${pattern.name}` },
            ]
          : [
              { accountId: cashDrawer!.id, entryType: 'DEBIT' as const, amount, description: `Cash paid to ${pattern.name}` },
              { accountId: account.id, entryType: 'CREDIT' as const, amount, description: `Withdrawal from ${pattern.name}` },
            ];

        const transaction = await this.ledgerService.createTransaction(
          tenantId,
          reference,
          description,
          entries,
        );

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

    throw new BadRequestException('Unrecognized SMS format');
  }

  async getSmsLogs(tenantId: string, skip = 0, take = 50) {
    return this.prisma.smsLog.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
  }
}
