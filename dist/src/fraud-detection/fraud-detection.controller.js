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
exports.FraudDetectionController = void 0;
const common_1 = require("@nestjs/common");
const tenant_guard_1 = require("../tenant/tenant.guard");
const tenant_decorator_1 = require("../tenant/tenant.decorator");
const roles_decorator_1 = require("../common/roles.decorator");
const fraud_detection_service_1 = require("./fraud-detection.service");
let FraudDetectionController = class FraudDetectionController {
    fraudService;
    constructor(fraudService) {
        this.fraudService = fraudService;
    }
    analyze(tenantId, transactionId) {
        return this.fraudService.analyzeTransaction(tenantId, transactionId);
    }
    getAlerts(tenantId, skip, take) {
        return this.fraudService.getAlerts(tenantId, Number(skip) || 0, Number(take) || 50);
    }
    resolve(tenantId, id) {
        return this.fraudService.resolveAlert(tenantId, id);
    }
};
exports.FraudDetectionController = FraudDetectionController;
__decorate([
    (0, common_1.Post)('analyze/:transactionId'),
    (0, roles_decorator_1.Roles)('OWNER'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Param)('transactionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], FraudDetectionController.prototype, "analyze", null);
__decorate([
    (0, common_1.Get)('alerts'),
    (0, roles_decorator_1.Roles)('OWNER'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], FraudDetectionController.prototype, "getAlerts", null);
__decorate([
    (0, common_1.Post)('alerts/:id/resolve'),
    (0, roles_decorator_1.Roles)('OWNER'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], FraudDetectionController.prototype, "resolve", null);
exports.FraudDetectionController = FraudDetectionController = __decorate([
    (0, common_1.Controller)('fraud'),
    (0, common_1.UseGuards)(tenant_guard_1.TenantGuard),
    __metadata("design:paramtypes", [fraud_detection_service_1.FraudDetectionService])
], FraudDetectionController);
//# sourceMappingURL=fraud-detection.controller.js.map