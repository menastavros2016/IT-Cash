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
exports.SmsParserController = void 0;
const common_1 = require("@nestjs/common");
const tenant_guard_1 = require("../tenant/tenant.guard");
const tenant_decorator_1 = require("../tenant/tenant.decorator");
const roles_decorator_1 = require("../common/roles.decorator");
const public_decorator_1 = require("../common/public.decorator");
const prisma_service_1 = require("../prisma/prisma.service");
const sms_parser_service_1 = require("./sms-parser.service");
let SmsParserController = class SmsParserController {
    smsParserService;
    prisma;
    constructor(smsParserService, prisma) {
        this.smsParserService = smsParserService;
        this.prisma = prisma;
    }
    async parse(message, sender, tenantCode) {
        const tenant = await this.prisma.tenant.findUnique({ where: { code: tenantCode } });
        if (!tenant)
            throw new common_1.NotFoundException('Tenant not found');
        return this.smsParserService.parse(message, sender, tenant.id);
    }
    getLogs(tenantId, skip, take) {
        return this.smsParserService.getSmsLogs(tenantId, Number(skip) || 0, Number(take) || 50);
    }
};
exports.SmsParserController = SmsParserController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('parse'),
    __param(0, (0, common_1.Body)('message')),
    __param(1, (0, common_1.Body)('sender')),
    __param(2, (0, common_1.Body)('tenantCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], SmsParserController.prototype, "parse", null);
__decorate([
    (0, common_1.Get)('logs'),
    (0, common_1.UseGuards)(tenant_guard_1.TenantGuard),
    (0, roles_decorator_1.Roles)('OWNER'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], SmsParserController.prototype, "getLogs", null);
exports.SmsParserController = SmsParserController = __decorate([
    (0, common_1.Controller)('sms'),
    __metadata("design:paramtypes", [sms_parser_service_1.SmsParserService,
        prisma_service_1.PrismaService])
], SmsParserController);
//# sourceMappingURL=sms-parser.controller.js.map