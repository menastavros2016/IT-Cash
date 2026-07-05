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
exports.NotificationService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let NotificationService = class NotificationService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        return this.prisma.notification.create({ data });
    }
    async list(tenantId, userId, params) {
        const where = { tenantId };
        where.OR = [{ userId }, { userId: null }];
        if (params.isRead !== undefined)
            where.isRead = params.isRead;
        if (params.type)
            where.type = params.type;
        return this.prisma.notification.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            take: params.limit || 50,
            skip: params.offset || 0,
        });
    }
    async getUnreadCount(tenantId, userId) {
        const where = { tenantId, isRead: false };
        where.OR = [{ userId }, { userId: null }];
        return this.prisma.notification.count({ where });
    }
    async markRead(id, userId) {
        return this.prisma.notification.updateMany({
            where: { id, OR: [{ userId }, { userId: null }] },
            data: { isRead: true, readAt: new Date() },
        });
    }
    async markAllRead(tenantId, userId) {
        const where = { tenantId, isRead: false };
        where.OR = [{ userId }, { userId: null }];
        return this.prisma.notification.updateMany({
            where,
            data: { isRead: true, readAt: new Date() },
        });
    }
    async createForTenant(data) {
        return this.prisma.notification.create({
            data: { ...data, userId: null },
        });
    }
};
exports.NotificationService = NotificationService;
exports.NotificationService = NotificationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], NotificationService);
//# sourceMappingURL=notification.service.js.map