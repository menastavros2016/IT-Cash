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
exports.CustomerService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let CustomerService = class CustomerService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async search(tenantId, query) {
        if (!query || query.length < 2) {
            return this.prisma.customer.findMany({
                where: { tenantId },
                include: { phones: { take: 5 } },
                orderBy: { createdAt: 'desc' },
                take: 20,
            });
        }
        const byPhone = await this.prisma.customerPhone.findMany({
            where: { tenantId, phone: { contains: query } },
            include: { customer: { include: { phones: { take: 5 } } } },
            take: 20,
        });
        const fromPhoneIds = byPhone.map((p) => p.customerId);
        const byName = await this.prisma.customer.findMany({
            where: { tenantId, name: { contains: query, mode: 'insensitive' }, id: { notIn: fromPhoneIds } },
            include: { phones: { take: 5 } },
            orderBy: { createdAt: 'desc' },
            take: 20,
        });
        const fromPhone = byPhone.map((p) => p.customer);
        return [...fromPhone, ...byName];
    }
    async findById(id) {
        return this.prisma.customer.findUnique({
            where: { id },
            include: { phones: true },
        });
    }
    async findByPhone(tenantId, phone) {
        const cp = await this.prisma.customerPhone.findUnique({
            where: { tenantId_phone: { tenantId, phone } },
            include: { customer: true },
        });
        return cp?.customer ?? null;
    }
    async create(tenantId, data) {
        return this.prisma.customer.create({
            data: {
                tenantId,
                name: data.name,
                ...(data.phone ? { phones: { create: { tenantId, phone: data.phone, isPrimary: true } } } : {}),
            },
            include: { phones: true },
        });
    }
    async update(id, data) {
        return this.prisma.customer.update({
            where: { id },
            data,
            include: { phones: true },
        });
    }
    async addPhone(customerId, tenantId, phone) {
        return this.prisma.customerPhone.create({
            data: { customerId, tenantId, phone },
        });
    }
    async removePhone(phoneId) {
        return this.prisma.customerPhone.delete({ where: { id: phoneId } });
    }
    async findOrCreate(tenantId, data) {
        const existing = await this.findByPhone(tenantId, data.phone);
        if (existing) {
            if (existing.name !== data.name) {
                return this.prisma.customer.update({ where: { id: existing.id }, data: { name: data.name }, include: { phones: true } });
            }
            return existing;
        }
        return this.create(tenantId, data);
    }
    async getStatement(customerId) {
        return this.prisma.transaction.findMany({
            where: { customerId },
            include: { entries: true },
            orderBy: { createdAt: 'desc' },
            take: 50,
        });
    }
};
exports.CustomerService = CustomerService;
exports.CustomerService = CustomerService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CustomerService);
//# sourceMappingURL=customer.service.js.map