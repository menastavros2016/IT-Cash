"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = __importStar(require("bcrypt"));
const prisma_service_1 = require("../prisma/prisma.service");
const FULL_PERMISSIONS = [
    'dashboard:view',
    'transactions:create', 'transactions:view',
    'wallets:view', 'wallets:manage',
    'customers:view', 'customers:create',
    'shifts:open', 'shifts:close', 'shifts:view',
    'users:view', 'users:create', 'users:edit', 'users:delete',
    'roles:view', 'roles:manage',
    'settings:view', 'settings:edit',
    'reports:view',
    'fraud:view', 'fraud:resolve',
    'reconciliation:create', 'reconciliation:view',
    'sms:view',
];
let AuthService = class AuthService {
    prisma;
    jwtService;
    constructor(prisma, jwtService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
    }
    async register(tenantCode, tenantName, email, password, name) {
        const existingTenant = await this.prisma.tenant.findUnique({ where: { code: tenantCode } });
        if (existingTenant) {
            throw new common_1.ConflictException('Tenant code already exists');
        }
        const existingUser = await this.prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            throw new common_1.ConflictException('Email already registered');
        }
        const passwordHash = await bcrypt.hash(password, 10);
        const result = await this.prisma.$transaction(async (tx) => {
            const tenant = await tx.tenant.create({
                data: { name: tenantName, code: tenantCode },
            });
            const ownerRole = await tx.role.create({
                data: { tenantId: tenant.id, name: 'OWNER', permissions: FULL_PERMISSIONS },
            });
            await tx.role.create({
                data: { tenantId: tenant.id, name: 'CASHIER', permissions: [
                        'dashboard:view', 'transactions:create', 'transactions:view',
                        'wallets:view', 'customers:view', 'customers:create',
                        'shifts:open', 'shifts:close', 'shifts:view',
                    ] },
            });
            await tx.role.create({
                data: { tenantId: tenant.id, name: 'SUPERVISOR', permissions: [
                        'dashboard:view', 'transactions:create', 'transactions:view',
                        'wallets:view', 'customers:view', 'customers:create',
                        'shifts:open', 'shifts:close', 'shifts:view',
                        'reports:view', 'fraud:view', 'reconciliation:view',
                        'users:view', 'settings:view',
                    ] },
            });
            const newUser = await tx.user.create({
                data: { tenantId: tenant.id, email, passwordHash, name, roleId: ownerRole.id },
            });
            await tx.account.createMany({
                data: [
                    { tenantId: tenant.id, name: 'محفظة فودافون كاش', type: 'WALLET_VODAFONE_CASH', code: 'WALLET-VC' },
                    { tenantId: tenant.id, name: 'محفظة اورانج كاش', type: 'WALLET_ORANGE_CASH', code: 'WALLET-OC' },
                    { tenantId: tenant.id, name: 'محفظة اتصالات كاش', type: 'WALLET_ETISALAT_CASH', code: 'WALLET-EC' },
                    { tenantId: tenant.id, name: 'محفظة وي باي', type: 'WALLET_WE_PAY', code: 'WALLET-WP' },
                    { tenantId: tenant.id, name: 'الخزنة', type: 'CASH_DRAWER', code: 'CASH-DRWR' },
                    { tenantId: tenant.id, name: 'حساب العملاء', type: 'CUSTOMER_TRANSACTIONS', code: 'CUST-CLR' },
                ],
            });
            return { user: newUser, role: ownerRole };
        });
        const token = this.jwtService.sign({
            sub: result.user.id,
            tenantId: result.user.tenantId,
            role: result.role.name,
            permissions: result.role.permissions,
        });
        return {
            token,
            user: {
                id: result.user.id,
                email: result.user.email,
                name: result.user.name,
                role: result.role.name,
                permissions: result.role.permissions,
                tenantId: result.user.tenantId,
                isSuperAdmin: result.user.isSuperAdmin || false,
            },
        };
    }
    async login(email, password) {
        const user = await this.prisma.user.findUnique({
            where: { email },
            include: { role: true },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const token = this.jwtService.sign({
            sub: user.id,
            tenantId: user.tenantId,
            role: user.role.name,
            permissions: user.role.permissions,
        });
        return {
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role.name,
                permissions: user.role.permissions,
                tenantId: user.tenantId,
                isSuperAdmin: user.isSuperAdmin || false,
            },
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map