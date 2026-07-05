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
exports.TenantsController = void 0;
const common_1 = require("@nestjs/common");
const tenants_service_1 = require("./tenants.service");
const super_admin_decorator_1 = require("../common/super-admin.decorator");
const public_decorator_1 = require("../common/public.decorator");
let TenantsController = class TenantsController {
    tenantsService;
    constructor(tenantsService) {
        this.tenantsService = tenantsService;
    }
    trial(body) {
        return this.tenantsService.createTrial(body);
    }
    getAll() {
        return this.tenantsService.getAll();
    }
    getById(id) {
        return this.tenantsService.getById(id);
    }
    create(body) {
        return this.tenantsService.create(body);
    }
    setSubscription(id, body) {
        return this.tenantsService.setSubscription(id, body);
    }
    toggleStatus(id) {
        return this.tenantsService.toggleStatus(id);
    }
};
exports.TenantsController = TenantsController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('trial'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], TenantsController.prototype, "trial", null);
__decorate([
    (0, common_1.Get)(),
    (0, super_admin_decorator_1.SuperAdmin)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], TenantsController.prototype, "getAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, super_admin_decorator_1.SuperAdmin)(),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TenantsController.prototype, "getById", null);
__decorate([
    (0, common_1.Post)(),
    (0, super_admin_decorator_1.SuperAdmin)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], TenantsController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id/subscription'),
    (0, super_admin_decorator_1.SuperAdmin)(),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], TenantsController.prototype, "setSubscription", null);
__decorate([
    (0, common_1.Patch)(':id/toggle-status'),
    (0, super_admin_decorator_1.SuperAdmin)(),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TenantsController.prototype, "toggleStatus", null);
exports.TenantsController = TenantsController = __decorate([
    (0, common_1.Controller)('tenants'),
    __metadata("design:paramtypes", [tenants_service_1.TenantsService])
], TenantsController);
//# sourceMappingURL=tenants.controller.js.map