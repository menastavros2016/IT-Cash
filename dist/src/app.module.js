"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const config_1 = require("@nestjs/config");
const prisma_module_1 = require("./prisma/prisma.module");
const tenant_module_1 = require("./tenant/tenant.module");
const auth_module_1 = require("./auth/auth.module");
const ledger_module_1 = require("./ledger/ledger.module");
const sms_parser_module_1 = require("./sms-parser/sms-parser.module");
const shift_module_1 = require("./shift/shift.module");
const fraud_detection_module_1 = require("./fraud-detection/fraud-detection.module");
const reconciliation_module_1 = require("./reconciliation/reconciliation.module");
const settings_module_1 = require("./settings/settings.module");
const gateway_module_1 = require("./gateway/gateway.module");
const customer_module_1 = require("./customer/customer.module");
const tenants_module_1 = require("./tenants/tenants.module");
const users_module_1 = require("./users/users.module");
const roles_module_1 = require("./roles/roles.module");
const notification_module_1 = require("./notification/notification.module");
const jwt_guard_1 = require("./common/jwt.guard");
const roles_guard_1 = require("./common/roles.guard");
const super_admin_guard_1 = require("./common/super-admin.guard");
const subscription_guard_1 = require("./common/subscription.guard");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            prisma_module_1.PrismaModule,
            tenant_module_1.TenantModule,
            auth_module_1.AuthModule,
            ledger_module_1.LedgerModule,
            sms_parser_module_1.SmsParserModule,
            shift_module_1.ShiftModule,
            fraud_detection_module_1.FraudDetectionModule,
            reconciliation_module_1.ReconciliationModule,
            settings_module_1.SettingsModule,
            gateway_module_1.GatewayModule,
            customer_module_1.CustomerModule,
            tenants_module_1.TenantsModule,
            users_module_1.UsersModule,
            roles_module_1.RolesModule,
            notification_module_1.NotificationModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [
            app_service_1.AppService,
            { provide: core_1.APP_GUARD, useClass: jwt_guard_1.JwtGuard },
            { provide: core_1.APP_GUARD, useClass: roles_guard_1.RolesGuard },
            { provide: core_1.APP_GUARD, useClass: super_admin_guard_1.SuperAdminGuard },
            { provide: core_1.APP_GUARD, useClass: subscription_guard_1.SubscriptionGuard },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map