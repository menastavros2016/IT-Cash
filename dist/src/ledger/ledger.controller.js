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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LedgerController = void 0;
const common_1 = require("@nestjs/common");
const tenant_guard_1 = require("../tenant/tenant.guard");
const tenant_decorator_1 = require("../tenant/tenant.decorator");
const roles_decorator_1 = require("../common/roles.decorator");
const prisma_service_1 = require("../prisma/prisma.service");
const ledger_service_1 = require("./ledger.service");
const settings_service_1 = require("../settings/settings.service");
const customer_service_1 = require("../customer/customer.service");
const notification_service_1 = require("../notification/notification.service");
let LedgerController = class LedgerController {
    ledgerService;
    prisma;
    settings;
    customerService;
    notificationService;
    constructor(ledgerService, prisma, settings, customerService, notificationService) {
        this.ledgerService = ledgerService;
        this.prisma = prisma;
        this.settings = settings;
        this.customerService = customerService;
        this.notificationService = notificationService;
    }
    getAccounts(tenantId) {
        return this.prisma.account.findMany({
            where: { tenantId },
            orderBy: { code: 'asc' },
            omit: { imageUrl: true },
        });
    }
    async getAccount(tenantId, id) {
        const acc = await this.prisma.account.findFirst({ where: { id, tenantId } });
        if (!acc)
            throw new common_1.NotFoundException();
        return acc;
    }
    async getAccountImage(tenantId, id) {
        const acc = await this.prisma.account.findFirst({ where: { id, tenantId }, select: { imageUrl: true } });
        if (!acc)
            throw new common_1.NotFoundException();
        return { imageUrl: acc.imageUrl };
    }
    createAccount(tenantId, body) {
        return this.prisma.account.create({
            data: { tenantId, name: body.name, code: body.code, type: body.type, walletId: body.walletId, imageUrl: body.imageUrl, color: body.color },
        });
    }
    updateAccount(tenantId, id, body) {
        return this.prisma.account.updateMany({
            where: { id, tenantId },
            data: body,
        }).then(() => this.prisma.account.findFirst({ where: { id, tenantId } }));
    }
    async deactivateAccount(tenantId, id) {
        const txCount = await this.prisma.ledgerEntry.count({ where: { accountId: id } });
        if (txCount > 0) {
            await this.prisma.account.updateMany({ where: { id, tenantId }, data: { isActive: false } });
            return { message: 'تم تعطيل المحفظة (لا يمكن الحذف لوجود حركات سابقة)' };
        }
        await this.prisma.account.deleteMany({ where: { id, tenantId } });
        return { message: 'تم حذف المحفظة' };
    }
    async getTodayMovements(tenantId, id) {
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
    setCommission(tenantId, id, body) {
        const key = `commission_${body.type}_${id}`;
        return this.settings.set(tenantId, key, body.tiers);
    }
    setLimits(tenantId, id, body) {
        const key = `limits_${id}`;
        return this.settings.set(tenantId, key, body);
    }
    setNetworkFee(tenantId, id, body) {
        const key = `network_fee_${id}`;
        return this.settings.set(tenantId, key, body);
    }
    async getAccountSettings(tenantId, id) {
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
    async ensureClearingAccount(tenantId) {
        const existing = await this.prisma.account.findFirst({
            where: { tenantId, type: 'CUSTOMER_TRANSACTIONS' },
        });
        if (existing)
            return existing;
        return this.prisma.account.create({
            data: {
                tenantId,
                name: 'حساب العملاء',
                type: 'CUSTOMER_TRANSACTIONS',
                code: 'CUST-CLR',
            },
        });
    }
    async ensureCommissionAccount(tenantId) {
        const existing = await this.prisma.account.findFirst({
            where: { tenantId, type: 'REVENUE', code: 'COMMISSION' },
        });
        if (existing)
            return existing;
        return this.prisma.account.create({
            data: {
                tenantId,
                name: 'عمولات',
                type: 'REVENUE',
                code: 'COMMISSION',
            },
        });
    }
    async ensureReceivableAccount(tenantId) {
        const existing = await this.prisma.account.findFirst({
            where: { tenantId, type: 'RECEIVABLE' },
        });
        if (existing)
            return existing;
        return this.prisma.account.create({
            data: {
                tenantId,
                name: 'ذمم مدينة (عملاء)',
                type: 'RECEIVABLE',
                code: 'RECV',
            },
        });
    }
    async sendToCustomer(tenantId, walletAccountId, amount, customerPhone, customerName, description, commission, drawerSource, req) {
        const walletBal = await this.ledgerService.getAccountBalance(tenantId, walletAccountId);
        if (amount > walletBal.balance) {
            throw new common_1.BadRequestException(`الرصيد غير كافي في المحفظة (المتاح: ${walletBal.balance} ج)`);
        }
        const shift = await this.ledgerService.getOpenShift(tenantId, req.user.id);
        const customer = await this.customerService.findOrCreate(tenantId, { name: customerName || customerPhone, phone: customerPhone });
        const clearing = await this.ensureClearingAccount(tenantId);
        const commAcc = await this.ensureCommissionAccount(tenantId);
        const ref = `SEND-${Date.now()}`;
        const comm = Number(commission) || 0;
        let desc = description || `تحويل للعميل ${customer.name} من ${walletBal.accountName}`;
        if (drawerSource)
            desc += ` [مصدر الفرق: ${drawerSource}]`;
        const entries = [
            { accountId: clearing.id, entryType: 'DEBIT', amount: amount + comm },
            { accountId: walletAccountId, entryType: 'CREDIT', amount },
        ];
        if (comm > 0) {
            entries.push({ accountId: commAcc.id, entryType: 'CREDIT', amount: comm });
        }
        return this.ledgerService.createTransaction(tenantId, ref, desc, entries, req.user.id, customer.id, shift.id);
    }
    async receiveFromCustomer(tenantId, walletAccountId, amount, customerPhone, customerName, description, commission, drawerSource, req) {
        const account = await this.prisma.account.findFirst({ where: { id: walletAccountId, tenantId } });
        if (!account)
            throw new common_1.NotFoundException('المحفظة غير موجودة');
        const shift = await this.ledgerService.getOpenShift(tenantId, req.user.id);
        const customer = await this.customerService.findOrCreate(tenantId, { name: customerName || customerPhone, phone: customerPhone });
        const clearing = await this.ensureClearingAccount(tenantId);
        const commAcc = await this.ensureCommissionAccount(tenantId);
        const ref = `RECV-${Date.now()}`;
        const comm = Number(commission) || 0;
        const cashOutAmount = amount - comm;
        let desc = description || `استقبال من عميل ${customer.name} إلى ${account.name}`;
        if (drawerSource)
            desc += ` [مصدر الفرق: ${drawerSource}]`;
        const entries = [
            { accountId: walletAccountId, entryType: 'DEBIT', amount },
            { accountId: clearing.id, entryType: 'CREDIT', amount: cashOutAmount },
        ];
        if (comm > 0) {
            entries.push({ accountId: commAcc.id, entryType: 'CREDIT', amount: comm });
        }
        return this.ledgerService.createTransaction(tenantId, ref, desc, entries, req.user.id, customer.id, shift.id);
    }
    async sendToCustomerMulti(tenantId, entries, customerPhone, customerName, description, commission, drawerSource, req) {
        if (!entries || entries.length === 0)
            throw new common_1.BadRequestException('يجب إدخال محفظة واحدة على الأقل');
        const totalAmount = entries.reduce((s, e) => s + e.amount, 0);
        for (const entry of entries) {
            const wb = await this.ledgerService.getAccountBalance(tenantId, entry.walletAccountId);
            if (entry.amount > wb.balance) {
                throw new common_1.BadRequestException(`الرصيد غير كافي في المحفظة ${wb.accountName} (المتاح: ${wb.balance} ج)`);
            }
        }
        const shift = await this.ledgerService.getOpenShift(tenantId, req.user.id);
        const customer = await this.customerService.findOrCreate(tenantId, { name: customerName || customerPhone, phone: customerPhone });
        const clearing = await this.ensureClearingAccount(tenantId);
        const commAcc = await this.ensureCommissionAccount(tenantId);
        const ref = `SEND-${Date.now()}`;
        const comm = Number(commission) || 0;
        let desc = description || `تحويل للعميل ${customer.name}`;
        if (drawerSource)
            desc += ` [مصدر الفرق: ${drawerSource}]`;
        const ledgerEntries = [
            { accountId: clearing.id, entryType: 'DEBIT', amount: totalAmount + comm },
        ];
        if (comm > 0) {
            ledgerEntries.push({ accountId: commAcc.id, entryType: 'CREDIT', amount: comm });
        }
        for (const e of entries) {
            ledgerEntries.push({ accountId: e.walletAccountId, entryType: 'CREDIT', amount: e.amount });
        }
        return this.ledgerService.createTransaction(tenantId, ref, desc, ledgerEntries, req.user.id, customer.id, shift.id);
    }
    async creditSend(tenantId, walletAccountId, customerId, amount, description, commission, req) {
        if (!customerId)
            throw new common_1.BadRequestException('معرف العميل مطلوب');
        if (!amount || amount <= 0)
            throw new common_1.BadRequestException('المبلغ غير صحيح');
        if (!walletAccountId)
            throw new common_1.BadRequestException('معرف المحفظة مطلوب');
        const wallet = await this.prisma.account.findUnique({ where: { id: walletAccountId } });
        if (!wallet)
            throw new common_1.NotFoundException('المحفظة غير موجودة');
        const customer = await this.customerService.findById(customerId);
        if (!customer)
            throw new common_1.NotFoundException('العميل غير موجود');
        if (!customer.isActive)
            throw new common_1.BadRequestException('العميل غير نشط');
        const creditLimit = Number(customer.creditLimit);
        const newBalance = Number(customer.balance) + amount;
        if (creditLimit > 0 && newBalance > creditLimit) {
            throw new common_1.BadRequestException(`تجاوز حد الائتمان (الحد: ${creditLimit} ج، المطلوب: ${newBalance} ج)`);
        }
        const shift = await this.ledgerService.getOpenShift(tenantId, req.user.id);
        const receivable = await this.ensureReceivableAccount(tenantId);
        const commAcc = await this.ensureCommissionAccount(tenantId);
        const ref = `CREDIT-SEND-${Date.now()}`;
        const comm = Number(commission) || 0;
        const entries = [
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
    async creditPayment(tenantId, walletAccountId, customerId, amount, description, commission, req) {
        if (!customerId)
            throw new common_1.BadRequestException('معرف العميل مطلوب');
        if (!amount || amount <= 0)
            throw new common_1.BadRequestException('المبلغ غير صحيح');
        if (!walletAccountId)
            throw new common_1.BadRequestException('معرف المحفظة مطلوب');
        const wallet = await this.prisma.account.findUnique({ where: { id: walletAccountId } });
        if (!wallet)
            throw new common_1.NotFoundException('المحفظة غير موجودة');
        const customer = await this.customerService.findById(customerId);
        if (!customer)
            throw new common_1.NotFoundException('العميل غير موجود');
        const currentBalance = Number(customer.balance);
        if (currentBalance < amount)
            throw new common_1.BadRequestException(`العميل مديون فقط ${currentBalance} ج — لا يمكن تحصيل ${amount} ج`);
        const newBalance = currentBalance - amount;
        const shift = await this.ledgerService.getOpenShift(tenantId, req.user.id);
        const receivable = await this.ensureReceivableAccount(tenantId);
        const commAcc = await this.ensureCommissionAccount(tenantId);
        const ref = `CREDIT-PAY-${Date.now()}`;
        const comm = Number(commission) || 0;
        const entries = [
            { accountId: wallet.id, entryType: 'DEBIT', amount },
            { accountId: receivable.id, entryType: 'CREDIT', amount },
        ];
        if (comm > 0) {
            entries.push({ accountId: commAcc.id, entryType: 'CREDIT', amount: comm });
        }
        await this.prisma.customer.update({ where: { id: customerId }, data: { balance: newBalance } });
        return this.ledgerService.createTransaction(tenantId, ref, description || `سداد عميل ${customer.name}`, entries, req.user.id, customerId, shift.id);
    }
    async setWalletLimits(tenantId, accountId, minBalance, maxBalance) {
        return this.prisma.account.update({
            where: { id: accountId, tenantId },
            data: { minBalance: minBalance ?? null, maxBalance: maxBalance ?? null },
        });
    }
    async simpleTransfer(tenantId, fromAccountId, toAccountId, amount, description, reference, req) {
        const shift = await this.ledgerService.getOpenShift(tenantId, req.user.id);
        const entries = [
            { accountId: fromAccountId, entryType: 'CREDIT', amount },
            { accountId: toAccountId, entryType: 'DEBIT', amount },
        ];
        return this.ledgerService.createTransaction(tenantId, reference || `TRF-${Date.now()}`, description || '\u062A\u062D\u0648\u064A\u0644', entries, req.user.id, undefined, shift.id);
    }
    async createTransaction(tenantId, reference, description, entries, req) {
        const shift = await this.ledgerService.getOpenShift(tenantId, req.user.id);
        return this.ledgerService.createTransaction(tenantId, reference, description, entries, req.user.id, undefined, shift.id);
    }
    getTransactions(tenantId, skip, take) {
        return this.ledgerService.getTransactions(tenantId, Number(skip) || 0, Number(take) || 50);
    }
    getTransaction(tenantId, id) {
        return this.ledgerService.getTransaction(tenantId, id);
    }
    async deleteTransaction(tenantId, id) {
        return this.ledgerService.deleteTransaction(tenantId, id);
    }
    async reverseTransaction(tenantId, id, description, req) {
        const shift = await this.ledgerService.getOpenShift(tenantId, req.user.id);
        return this.ledgerService.reverseTransaction(tenantId, id, description || 'عكس معاملة', shift.id, req.user.id);
    }
    getBalance(tenantId, accountId) {
        return this.ledgerService.getAccountBalance(tenantId, accountId);
    }
    async getBalancesReport(tenantId) {
        const accounts = await this.prisma.account.findMany({ where: { tenantId, type: { not: 'CUSTOMER_TRANSACTIONS' } } });
        const result = [];
        for (const acc of accounts) {
            const bal = await this.ledgerService.getAccountBalance(tenantId, acc.id);
            result.push(bal);
        }
        return result;
    }
    async getStatement(tenantId, accountId, from, to) {
        const account = await this.prisma.account.findFirst({ where: { id: accountId, tenantId } });
        if (!account)
            throw new common_1.NotFoundException('Account not found');
        const where = { tenantId, entries: { some: { accountId } } };
        if (from || to) {
            where.transactionDate = {};
            if (from)
                where.transactionDate.gte = new Date(from);
            if (to)
                where.transactionDate.lte = new Date(to);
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
    async clearData(tenantId) {
        const txns = await this.prisma.transaction.findMany({ where: { tenantId }, select: { id: true } });
        const txnIds = txns.map(t => t.id);
        if (txnIds.length > 0) {
            await this.prisma.ledgerEntry.deleteMany({ where: { transactionId: { in: txnIds } } });
            await this.prisma.transaction.deleteMany({ where: { id: { in: txnIds } } });
        }
        await this.prisma.shift.deleteMany({ where: { tenantId } });
        return { message: 'تم مسح جميع الحركات والشفتات' };
    }
    async getCommissionReport(tenantId, from, to, accountId, customerId) {
        const where = { account: { tenantId, code: 'COMMISSION', type: 'REVENUE' } };
        if (from || to) {
            where.createdAt = {};
            if (from)
                where.createdAt.gte = new Date(from);
            if (to)
                where.createdAt.lte = new Date(to);
        }
        if (accountId)
            where.accountId = accountId;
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
};
exports.LedgerController = LedgerController;
__decorate([
    (0, common_1.Get)('accounts'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], LedgerController.prototype, "getAccounts", null);
__decorate([
    (0, common_1.Get)('accounts/:id'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "getAccount", null);
__decorate([
    (0, common_1.Get)('accounts/:id/image'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "getAccountImage", null);
__decorate([
    (0, common_1.Post)('accounts'),
    (0, roles_decorator_1.Roles)('OWNER'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], LedgerController.prototype, "createAccount", null);
__decorate([
    (0, common_1.Patch)('accounts/:id'),
    (0, roles_decorator_1.Roles)('OWNER'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], LedgerController.prototype, "updateAccount", null);
__decorate([
    (0, common_1.Delete)('accounts/:id'),
    (0, roles_decorator_1.Roles)('OWNER'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "deactivateAccount", null);
__decorate([
    (0, common_1.Get)('accounts/:id/today'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "getTodayMovements", null);
__decorate([
    (0, common_1.Post)('accounts/:id/commission'),
    (0, roles_decorator_1.Roles)('OWNER'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], LedgerController.prototype, "setCommission", null);
__decorate([
    (0, common_1.Post)('accounts/:id/limits'),
    (0, roles_decorator_1.Roles)('OWNER'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], LedgerController.prototype, "setLimits", null);
__decorate([
    (0, common_1.Post)('accounts/:id/network-fee'),
    (0, roles_decorator_1.Roles)('OWNER'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], LedgerController.prototype, "setNetworkFee", null);
__decorate([
    (0, common_1.Get)('accounts/:id/settings'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "getAccountSettings", null);
__decorate([
    (0, common_1.Post)('customer/send'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Body)('walletAccountId')),
    __param(2, (0, common_1.Body)('amount')),
    __param(3, (0, common_1.Body)('customerPhone')),
    __param(4, (0, common_1.Body)('customerName')),
    __param(5, (0, common_1.Body)('description')),
    __param(6, (0, common_1.Body)('commission')),
    __param(7, (0, common_1.Body)('drawerSource')),
    __param(8, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number, String, String, String, Number, String, Object]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "sendToCustomer", null);
__decorate([
    (0, common_1.Post)('customer/receive'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Body)('walletAccountId')),
    __param(2, (0, common_1.Body)('amount')),
    __param(3, (0, common_1.Body)('customerPhone')),
    __param(4, (0, common_1.Body)('customerName')),
    __param(5, (0, common_1.Body)('description')),
    __param(6, (0, common_1.Body)('commission')),
    __param(7, (0, common_1.Body)('drawerSource')),
    __param(8, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number, String, String, String, Number, String, Object]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "receiveFromCustomer", null);
__decorate([
    (0, common_1.Post)('customer/send-multi'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Body)('entries')),
    __param(2, (0, common_1.Body)('customerPhone')),
    __param(3, (0, common_1.Body)('customerName')),
    __param(4, (0, common_1.Body)('description')),
    __param(5, (0, common_1.Body)('commission')),
    __param(6, (0, common_1.Body)('drawerSource')),
    __param(7, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Array, String, String, String, Number, String, Object]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "sendToCustomerMulti", null);
__decorate([
    (0, common_1.Post)('credit/send'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Body)('walletAccountId')),
    __param(2, (0, common_1.Body)('customerId')),
    __param(3, (0, common_1.Body)('amount')),
    __param(4, (0, common_1.Body)('description')),
    __param(5, (0, common_1.Body)('commission')),
    __param(6, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Number, String, Number, Object]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "creditSend", null);
__decorate([
    (0, common_1.Post)('credit/payment'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Body)('walletAccountId')),
    __param(2, (0, common_1.Body)('customerId')),
    __param(3, (0, common_1.Body)('amount')),
    __param(4, (0, common_1.Body)('description')),
    __param(5, (0, common_1.Body)('commission')),
    __param(6, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Number, String, Number, Object]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "creditPayment", null);
__decorate([
    (0, common_1.Post)('accounts/:id/wallet-limits'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)('minBalance')),
    __param(3, (0, common_1.Body)('maxBalance')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object, Object]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "setWalletLimits", null);
__decorate([
    (0, common_1.Post)('transfer'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Body)('fromAccountId')),
    __param(2, (0, common_1.Body)('toAccountId')),
    __param(3, (0, common_1.Body)('amount')),
    __param(4, (0, common_1.Body)('description')),
    __param(5, (0, common_1.Body)('reference')),
    __param(6, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Number, String, String, Object]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "simpleTransfer", null);
__decorate([
    (0, common_1.Post)('transactions'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Body)('reference')),
    __param(2, (0, common_1.Body)('description')),
    __param(3, (0, common_1.Body)('entries')),
    __param(4, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Array, Object]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "createTransaction", null);
__decorate([
    (0, common_1.Get)('transactions'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], LedgerController.prototype, "getTransactions", null);
__decorate([
    (0, common_1.Get)('transactions/:id'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], LedgerController.prototype, "getTransaction", null);
__decorate([
    (0, common_1.Delete)('transactions/:id'),
    (0, roles_decorator_1.Roles)('OWNER'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "deleteTransaction", null);
__decorate([
    (0, common_1.Post)('transactions/:id/reverse'),
    (0, roles_decorator_1.Roles)('OWNER'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)('description')),
    __param(3, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Object]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "reverseTransaction", null);
__decorate([
    (0, common_1.Get)('accounts/:accountId/balance'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Param)('accountId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], LedgerController.prototype, "getBalance", null);
__decorate([
    (0, common_1.Get)('report/balances'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "getBalancesReport", null);
__decorate([
    (0, common_1.Get)('report/statement'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Query)('accountId')),
    __param(2, (0, common_1.Query)('from')),
    __param(3, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "getStatement", null);
__decorate([
    (0, common_1.Post)('clear-data'),
    (0, roles_decorator_1.Roles)('OWNER'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "clearData", null);
__decorate([
    (0, common_1.Get)('report/commissions'),
    (0, roles_decorator_1.Roles)('OWNER', 'CASHIER', 'SUPERVISOR'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Query)('from')),
    __param(2, (0, common_1.Query)('to')),
    __param(3, (0, common_1.Query)('accountId')),
    __param(4, (0, common_1.Query)('customerId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], LedgerController.prototype, "getCommissionReport", null);
exports.LedgerController = LedgerController = __decorate([
    (0, common_1.Controller)('ledger'),
    (0, common_1.UseGuards)(tenant_guard_1.TenantGuard),
    __metadata("design:paramtypes", [ledger_service_1.LedgerService,
        prisma_service_1.PrismaService,
        settings_service_1.SettingsService,
        customer_service_1.CustomerService,
        notification_service_1.NotificationService])
], LedgerController);
//# sourceMappingURL=ledger.controller.js.map