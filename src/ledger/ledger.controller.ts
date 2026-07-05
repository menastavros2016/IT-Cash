import { Controller, Post, Get, Patch, Delete, Body, Param, Query, Req, UseGuards, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { TenantGuard } from '../tenant/tenant.guard';
import { TenantId } from '../tenant/tenant.decorator';
import { Roles } from '../common/roles.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { LedgerService } from './ledger.service';
import { SettingsService } from '../settings/settings.service';
import { CustomerService } from '../customer/customer.service';
import { NotificationService } from '../notification/notification.service';

@Controller('ledger')
@UseGuards(TenantGuard)
export class LedgerController {
  constructor(
    private ledgerService: LedgerService,
    private prisma: PrismaService,
    private settings: SettingsService,
    private customerService: CustomerService,
    private notificationService: NotificationService,
  ) {}

  @Get('accounts')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  getAccounts(@TenantId() tenantId: string) {
    return this.prisma.account.findMany({
      where: { tenantId },
      orderBy: { code: 'asc' },
      omit: { imageUrl: true },
    });
  }

  @Get('accounts/:id')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  async getAccount(@TenantId() tenantId: string, @Param('id') id: string) {
    const acc = await this.prisma.account.findFirst({ where: { id, tenantId } });
    if (!acc) throw new NotFoundException();
    return acc;
  }

  @Get('accounts/:id/image')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  async getAccountImage(@TenantId() tenantId: string, @Param('id') id: string) {
    const acc = await this.prisma.account.findFirst({ where: { id, tenantId }, select: { imageUrl: true } });
    if (!acc) throw new NotFoundException();
    return { imageUrl: acc.imageUrl };
  }

  @Post('accounts')
  @Roles('OWNER')
  createAccount(
    @TenantId() tenantId: string,
    @Body() body: { name: string; code: string; type: string; walletId?: string; imageUrl?: string; color?: string },
  ) {
    return this.prisma.account.create({
      data: { tenantId, name: body.name, code: body.code, type: body.type as any, walletId: body.walletId, imageUrl: body.imageUrl, color: body.color },
    });
  }

  @Patch('accounts/:id')
  @Roles('OWNER')
  updateAccount(
    @TenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: { name?: string; isActive?: boolean; color?: string; walletId?: string; imageUrl?: string },
  ) {
    return this.prisma.account.updateMany({
      where: { id, tenantId },
      data: body,
    }).then(() => this.prisma.account.findFirst({ where: { id, tenantId } }));
  }

  @Delete('accounts/:id')
  @Roles('OWNER')
  async deactivateAccount(
    @TenantId() tenantId: string,
    @Param('id') id: string,
  ) {
    const txCount = await this.prisma.ledgerEntry.count({ where: { accountId: id } });
    if (txCount > 0) {
      await this.prisma.account.updateMany({ where: { id, tenantId }, data: { isActive: false } });
      return { message: 'تم تعطيل المحفظة (لا يمكن الحذف لوجود حركات سابقة)' };
    }
    await this.prisma.account.deleteMany({ where: { id, tenantId } });
    return { message: 'تم حذف المحفظة' };
  }

  @Get('accounts/:id/today')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  async getTodayMovements(
    @TenantId() tenantId: string,
    @Param('id') id: string,
  ) {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const [debits, credits, txCount] = await Promise.all([
      this.prisma.ledgerEntry.aggregate({
        where: { accountId: id, entryType: 'DEBIT', createdAt: { gte: todayStart, lte: todayEnd } },
        _sum: { amount: true },
      }),
      this.prisma.ledgerEntry.aggregate({
        where: { accountId: id, entryType: 'CREDIT', createdAt: { gte: todayStart, lte: todayEnd } },
        _sum: { amount: true },
      }),
      this.prisma.ledgerEntry.count({
        where: { accountId: id, createdAt: { gte: todayStart, lte: todayEnd } },
      }),
    ]);

    return {
      todayDebits: debits._sum.amount?.toNumber() || 0,
      todayCredits: credits._sum.amount?.toNumber() || 0,
      todayTransactions: txCount,
    };
  }

  @Post('accounts/:id/commission')
  @Roles('OWNER')
  setCommission(
    @TenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: { type: string; tiers: any[] },
  ) {
    const key = `commission_${body.type}_${id}`;
    return this.settings.set(tenantId, key, body.tiers);
  }

  @Post('accounts/:id/limits')
  @Roles('OWNER')
  setLimits(
    @TenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    const key = `limits_${id}`;
    return this.settings.set(tenantId, key, body);
  }

  @Post('accounts/:id/network-fee')
  @Roles('OWNER')
  setNetworkFee(
    @TenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: { type: string; value: number },
  ) {
    const key = `network_fee_${id}`;
    return this.settings.set(tenantId, key, body);
  }

  @Get('accounts/:id/settings')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  async getAccountSettings(
    @TenantId() tenantId: string,
    @Param('id') id: string,
  ) {
    const all = await this.settings.getAll(tenantId);
    return {
      commission_withdrawal: all[`commission_withdrawal_${id}`] || [],
      commission_deposit: all[`commission_deposit_${id}`] || [],
      commission_network_same: all[`commission_network_same_${id}`] || [],
      commission_network_cross: all[`commission_network_cross_${id}`] || [],
      limits: all[`limits_${id}`] || {},
      networkFee: all[`network_fee_${id}`] || null,
    };
  }

  private async ensureClearingAccount(tenantId: string) {
    const existing = await this.prisma.account.findFirst({
      where: { tenantId, type: 'CUSTOMER_TRANSACTIONS' },
    });
    if (existing) return existing;
    return this.prisma.account.create({
      data: {
        tenantId,
        name: 'حساب العملاء',
        type: 'CUSTOMER_TRANSACTIONS',
        code: 'CUST-CLR',
      },
    });
  }

  private async ensureCommissionAccount(tenantId: string) {
    const existing = await this.prisma.account.findFirst({
      where: { tenantId, type: 'REVENUE', code: 'COMMISSION' },
    });
    if (existing) return existing;
    return this.prisma.account.create({
      data: {
        tenantId,
        name: 'عمولات',
        type: 'REVENUE',
        code: 'COMMISSION',
      },
    });
  }

  private async ensureReceivableAccount(tenantId: string) {
    const existing = await this.prisma.account.findFirst({
      where: { tenantId, type: 'RECEIVABLE' },
    });
    if (existing) return existing;
    return this.prisma.account.create({
      data: {
        tenantId,
        name: 'ذمم مدينة (عملاء)',
        type: 'RECEIVABLE',
        code: 'RECV',
      },
    });
  }

  @Post('customer/send')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  async sendToCustomer(
    @TenantId() tenantId: string,
    @Body('walletAccountId') walletAccountId: string,
    @Body('amount') amount: number,
    @Body('customerPhone') customerPhone: string,
    @Body('customerName') customerName: string,
    @Body('description') description: string,
    @Body('commission') commission: number,
    @Body('drawerSource') drawerSource: string,
    @Req() req: any,
  ) {
    const walletBal = await this.ledgerService.getAccountBalance(tenantId, walletAccountId);
    if (amount > walletBal.balance) {
      throw new BadRequestException(`الرصيد غير كافي في المحفظة (المتاح: ${walletBal.balance} ج)`);
    }
    const shift = await this.ledgerService.getOpenShift(tenantId, req.user.id);
    const customer = await this.customerService.findOrCreate(tenantId, { name: customerName || customerPhone, phone: customerPhone });
    const clearing = await this.ensureClearingAccount(tenantId);
    const commAcc = await this.ensureCommissionAccount(tenantId);
    const ref = `SEND-${Date.now()}`;
    const comm = Number(commission) || 0;
    let desc = description || `تحويل للعميل ${customer.name} من ${walletBal.accountName}`;
    if (drawerSource) desc += ` [مصدر الفرق: ${drawerSource}]`;
    const entries: any[] = [
      { accountId: clearing.id, entryType: 'DEBIT', amount: amount + comm },
      { accountId: walletAccountId, entryType: 'CREDIT', amount },
    ];
    if (comm > 0) {
      entries.push({ accountId: commAcc.id, entryType: 'CREDIT', amount: comm });
    }
    return this.ledgerService.createTransaction(
      tenantId, ref, desc, entries,
      req.user.id, customer.id, shift.id,
    );
  }

  @Post('customer/receive')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  async receiveFromCustomer(
    @TenantId() tenantId: string,
    @Body('walletAccountId') walletAccountId: string,
    @Body('amount') amount: number,
    @Body('customerPhone') customerPhone: string,
    @Body('customerName') customerName: string,
    @Body('description') description: string,
    @Body('commission') commission: number,
    @Body('drawerSource') drawerSource: string,
    @Req() req: any,
  ) {
    const account = await this.prisma.account.findFirst({ where: { id: walletAccountId, tenantId } });
    if (!account) throw new NotFoundException('المحفظة غير موجودة');
    const shift = await this.ledgerService.getOpenShift(tenantId, req.user.id);
    const customer = await this.customerService.findOrCreate(tenantId, { name: customerName || customerPhone, phone: customerPhone });
    const clearing = await this.ensureClearingAccount(tenantId);
    const commAcc = await this.ensureCommissionAccount(tenantId);
    const ref = `RECV-${Date.now()}`;
    const comm = Number(commission) || 0;
    const cashOutAmount = amount - comm;
    let desc = description || `استقبال من عميل ${customer.name} إلى ${account.name}`;
    if (drawerSource) desc += ` [مصدر الفرق: ${drawerSource}]`;
    const entries: any[] = [
      { accountId: walletAccountId, entryType: 'DEBIT', amount },
      { accountId: clearing.id, entryType: 'CREDIT', amount: cashOutAmount },
    ];
    if (comm > 0) {
      entries.push({ accountId: commAcc.id, entryType: 'CREDIT', amount: comm });
    }
    return this.ledgerService.createTransaction(
      tenantId, ref, desc, entries,
      req.user.id, customer.id, shift.id,
    );
  }

  @Post('customer/send-multi')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  async sendToCustomerMulti(
    @TenantId() tenantId: string,
    @Body('entries') entries: { walletAccountId: string; amount: number }[],
    @Body('customerPhone') customerPhone: string,
    @Body('customerName') customerName: string,
    @Body('description') description: string,
    @Body('commission') commission: number,
    @Body('drawerSource') drawerSource: string,
    @Req() req: any,
  ) {
    if (!entries || entries.length === 0) throw new BadRequestException('يجب إدخال محفظة واحدة على الأقل');
    const totalAmount = entries.reduce((s, e) => s + e.amount, 0);
    for (const entry of entries) {
      const wb = await this.ledgerService.getAccountBalance(tenantId, entry.walletAccountId);
      if (entry.amount > wb.balance) {
        throw new BadRequestException(`الرصيد غير كافي في المحفظة ${wb.accountName} (المتاح: ${wb.balance} ج)`);
      }
    }
    const shift = await this.ledgerService.getOpenShift(tenantId, req.user.id);
    const customer = await this.customerService.findOrCreate(tenantId, { name: customerName || customerPhone, phone: customerPhone });
    const clearing = await this.ensureClearingAccount(tenantId);
    const commAcc = await this.ensureCommissionAccount(tenantId);
    const ref = `SEND-${Date.now()}`;
    const comm = Number(commission) || 0;
    let desc = description || `تحويل للعميل ${customer.name}`;
    if (drawerSource) desc += ` [مصدر الفرق: ${drawerSource}]`;
    const ledgerEntries: any[] = [
      { accountId: clearing.id, entryType: 'DEBIT', amount: totalAmount + comm },
    ];
    if (comm > 0) {
      ledgerEntries.push({ accountId: commAcc.id, entryType: 'CREDIT', amount: comm });
    }
    for (const e of entries) {
      ledgerEntries.push({ accountId: e.walletAccountId, entryType: 'CREDIT', amount: e.amount });
    }
    return this.ledgerService.createTransaction(
      tenantId, ref, desc, ledgerEntries,
      req.user.id, customer.id, shift.id,
    );
  }

  @Post('credit/send')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  async creditSend(
    @TenantId() tenantId: string,
    @Body('walletAccountId') walletAccountId: string,
    @Body('customerId') customerId: string,
    @Body('amount') amount: number,
    @Body('description') description: string,
    @Body('commission') commission: number,
    @Req() req: any,
  ) {
    if (!customerId) throw new BadRequestException('معرف العميل مطلوب');
    if (!amount || amount <= 0) throw new BadRequestException('المبلغ غير صحيح');
    if (!walletAccountId) throw new BadRequestException('معرف المحفظة مطلوب');
    const wallet = await this.prisma.account.findUnique({ where: { id: walletAccountId } });
    if (!wallet) throw new NotFoundException('المحفظة غير موجودة');
    const customer = await this.customerService.findById(customerId);
    if (!customer) throw new NotFoundException('العميل غير موجود');
    if (!customer.isActive) throw new BadRequestException('العميل غير نشط');
    const creditLimit = Number(customer.creditLimit);
    const newBalance = Number(customer.balance) + amount;
    if (creditLimit > 0 && newBalance > creditLimit) {
      throw new BadRequestException(`تجاوز حد الائتمان (الحد: ${creditLimit} ج، المطلوب: ${newBalance} ج)`);
    }
    const shift = await this.ledgerService.getOpenShift(tenantId, req.user.id);
    const receivable = await this.ensureReceivableAccount(tenantId);
    const commAcc = await this.ensureCommissionAccount(tenantId);
    const ref = `CREDIT-SEND-${Date.now()}`;
    const comm = Number(commission) || 0;
    const entries: any[] = [
      { accountId: wallet.id, entryType: 'CREDIT', amount },
      { accountId: receivable.id, entryType: 'DEBIT', amount },
    ];
    if (comm > 0) {
      entries.push({ accountId: commAcc.id, entryType: 'CREDIT', amount: comm });
    }
    await this.prisma.customer.update({ where: { id: customerId }, data: { balance: newBalance } });
    const tx = await this.ledgerService.createTransaction(tenantId, ref, description || `بيع أجل ${customer.name}`, entries, req.user.id, customerId, shift.id);
    if (creditLimit > 0 && newBalance >= creditLimit * 0.8) {
      await this.notificationService.create({
        tenantId, type: 'CUSTOMER_CREDIT_LIMIT', title: `اقتراب حد الائتمان للعميل ${customer.name}`,
        body: `الرصيد الحالي: ${newBalance} ج من أصل ${customer.creditLimit} ج`,
        userId: req.user.id, linkUrl: `/customers/${customerId}`,
      });
    }
    return tx;
  }

  @Post('credit/payment')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  async creditPayment(
    @TenantId() tenantId: string,
    @Body('walletAccountId') walletAccountId: string,
    @Body('customerId') customerId: string,
    @Body('amount') amount: number,
    @Body('description') description: string,
    @Body('commission') commission: number,
    @Req() req: any,
  ) {
    if (!customerId) throw new BadRequestException('معرف العميل مطلوب');
    if (!amount || amount <= 0) throw new BadRequestException('المبلغ غير صحيح');
    if (!walletAccountId) throw new BadRequestException('معرف المحفظة مطلوب');
    const wallet = await this.prisma.account.findUnique({ where: { id: walletAccountId } });
    if (!wallet) throw new NotFoundException('المحفظة غير موجودة');
    const customer = await this.customerService.findById(customerId);
    if (!customer) throw new NotFoundException('العميل غير موجود');
    const currentBalance = Number(customer.balance);
    if (currentBalance < amount) throw new BadRequestException(`العميل مديون فقط ${currentBalance} ج — لا يمكن تحصيل ${amount} ج`);
    const newBalance = currentBalance - amount;
    const shift = await this.ledgerService.getOpenShift(tenantId, req.user.id);
    const receivable = await this.ensureReceivableAccount(tenantId);
    const commAcc = await this.ensureCommissionAccount(tenantId);
    const ref = `CREDIT-PAY-${Date.now()}`;
    const comm = Number(commission) || 0;
    const entries: any[] = [
      { accountId: wallet.id, entryType: 'DEBIT', amount },
      { accountId: receivable.id, entryType: 'CREDIT', amount },
    ];
    if (comm > 0) {
      entries.push({ accountId: commAcc.id, entryType: 'CREDIT', amount: comm });
    }
    await this.prisma.customer.update({ where: { id: customerId }, data: { balance: newBalance } });
    return this.ledgerService.createTransaction(tenantId, ref, description || `سداد عميل ${customer.name}`, entries, req.user.id, customerId, shift.id);
  }

  @Post('accounts/:id/wallet-limits')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  async setWalletLimits(
    @TenantId() tenantId: string,
    @Param('id') accountId: string,
    @Body('minBalance') minBalance: number | null,
    @Body('maxBalance') maxBalance: number | null,
  ) {
    return this.prisma.account.update({
      where: { id: accountId, tenantId },
      data: { minBalance: minBalance ?? null, maxBalance: maxBalance ?? null },
    });
  }

  @Post('transfer')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  async simpleTransfer(
    @TenantId() tenantId: string,
    @Body('fromAccountId') fromAccountId: string,
    @Body('toAccountId') toAccountId: string,
    @Body('amount') amount: number,
    @Body('description') description: string,
    @Body('reference') reference: string,
    @Req() req: any,
  ) {
    const shift = await this.ledgerService.getOpenShift(tenantId, req.user.id);
    const entries = [
      { accountId: fromAccountId, entryType: 'CREDIT', amount },
      { accountId: toAccountId, entryType: 'DEBIT', amount },
    ];
    return this.ledgerService.createTransaction(tenantId, reference || `TRF-${Date.now()}`, description || '\u062A\u062D\u0648\u064A\u0644', entries as any, req.user.id, undefined, shift.id);
  }

  @Post('transactions')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  async createTransaction(
    @TenantId() tenantId: string,
    @Body('reference') reference: string,
    @Body('description') description: string,
    @Body('entries') entries: { accountId: string; entryType: string; amount: number; description?: string }[],
    @Req() req: any,
  ) {
    const shift = await this.ledgerService.getOpenShift(tenantId, req.user.id);
    return this.ledgerService.createTransaction(tenantId, reference, description, entries as any, req.user.id, undefined, shift.id);
  }

  @Get('transactions')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  getTransactions(
    @TenantId() tenantId: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    return this.ledgerService.getTransactions(tenantId, Number(skip) || 0, Number(take) || 50);
  }

  @Get('transactions/:id')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  getTransaction(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.ledgerService.getTransaction(tenantId, id);
  }

  @Delete('transactions/:id')
  @Roles('OWNER')
  async deleteTransaction(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.ledgerService.deleteTransaction(tenantId, id);
  }

  @Post('transactions/:id/reverse')
  @Roles('OWNER')
  async reverseTransaction(
    @TenantId() tenantId: string,
    @Param('id') id: string,
    @Body('description') description: string,
    @Req() req: any,
  ) {
    const shift = await this.ledgerService.getOpenShift(tenantId, req.user.id);
    return this.ledgerService.reverseTransaction(tenantId, id, description || 'عكس معاملة', shift.id, req.user.id);
  }

  @Get('accounts/:accountId/balance')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  getBalance(@TenantId() tenantId: string, @Param('accountId') accountId: string) {
    return this.ledgerService.getAccountBalance(tenantId, accountId);
  }

  @Get('report/balances')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  async getBalancesReport(@TenantId() tenantId: string) {
    const accounts = await this.prisma.account.findMany({ where: { tenantId, type: { not: 'CUSTOMER_TRANSACTIONS' } } });
    const result: any[] = [];
    for (const acc of accounts) {
      const bal = await this.ledgerService.getAccountBalance(tenantId, acc.id);
      result.push(bal);
    }
    return result;
  }

  @Get('report/statement')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  async getStatement(
    @TenantId() tenantId: string,
    @Query('accountId') accountId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    const account = await this.prisma.account.findFirst({ where: { id: accountId, tenantId } });
    if (!account) throw new NotFoundException('Account not found');

    const where: any = { tenantId, entries: { some: { accountId } } };
    if (from || to) {
      where.transactionDate = {};
      if (from) where.transactionDate.gte = new Date(from);
      if (to) where.transactionDate.lte = new Date(to);
    }

    const transactions = await this.prisma.transaction.findMany({
      where,
      include: { entries: { where: { accountId }, include: { account: true } }, customer: true },
      orderBy: { transactionDate: 'asc' },
    });

    let runningBalance = 0;
    const openingAgg = await this.prisma.ledgerEntry.aggregate({
      where: { accountId, createdAt: from ? { lt: new Date(from) } : undefined },
      _sum: { amount: true },
    });
    const openingDebit = await this.prisma.ledgerEntry.aggregate({
      where: { accountId, entryType: 'DEBIT', createdAt: from ? { lt: new Date(from) } : undefined },
      _sum: { amount: true },
    });
    const openingCredit = await this.prisma.ledgerEntry.aggregate({
      where: { accountId, entryType: 'CREDIT', createdAt: from ? { lt: new Date(from) } : undefined },
      _sum: { amount: true },
    });
    const openingDebits = openingDebit._sum.amount?.toNumber() || 0;
    const openingCredits = openingCredit._sum.amount?.toNumber() || 0;
    runningBalance = openingDebits - openingCredits;

    const items = transactions.map((tx) => {
      const entry = tx.entries[0];
      const isDebit = entry?.entryType === 'DEBIT';
      const amt = entry?.amount?.toNumber() || 0;
      runningBalance += isDebit ? amt : -amt;
      return {
        date: tx.transactionDate,
        reference: tx.reference,
        description: tx.description,
        debit: isDebit ? amt : 0,
        credit: isDebit ? 0 : amt,
        balance: runningBalance,
        customer: tx.customer ? { name: tx.customer.name } : null,
      };
    });

    return {
      account: { id: account.id, name: account.name, type: account.type },
      openingBalance: openingDebits - openingCredits,
      from: from || null,
      to: to || null,
      items,
    };
  }

  @Post('clear-data')
  @Roles('OWNER')
  async clearData(@TenantId() tenantId: string) {
    const txns = await this.prisma.transaction.findMany({ where: { tenantId }, select: { id: true } });
    const txnIds = txns.map(t => t.id);
    if (txnIds.length > 0) {
      await this.prisma.ledgerEntry.deleteMany({ where: { transactionId: { in: txnIds } } });
      await this.prisma.transaction.deleteMany({ where: { id: { in: txnIds } } });
    }
    await this.prisma.shift.deleteMany({ where: { tenantId } });
    return { message: 'تم مسح جميع الحركات والشفتات' };
  }

  @Get('report/commissions')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  async getCommissionReport(
    @TenantId() tenantId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('accountId') accountId?: string,
    @Query('customerId') customerId?: string,
  ) {
    const where: any = { account: { tenantId, code: 'COMMISSION', type: 'REVENUE' } };
    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = new Date(from);
      if (to) where.createdAt.lte = new Date(to);
    }
    if (accountId) where.accountId = accountId;
    const entries = await this.prisma.ledgerEntry.findMany({
      where,
      include: {
        transaction: { include: { customer: true } },
        account: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    const totalCommission = entries.reduce((s, e) => s + (e.amount?.toNumber ? e.amount.toNumber() : Number(e.amount || 0)), 0);
    return {
      entries: entries.map((e) => ({
        id: e.id,
        amount: e.amount?.toNumber ? e.amount.toNumber() : Number(e.amount || 0),
        description: e.description,
        createdAt: e.createdAt,
        transaction: {
          id: e.transaction.id,
          reference: e.transaction.reference,
          description: e.transaction.description,
        },
        customer: e.transaction.customer ? { id: e.transaction.customer.id, name: e.transaction.customer.name } : null,
        accountName: e.account.name,
      })),
      totalCommission,
      from: from || null,
      to: to || null,
    };
  }
}
