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
exports.TransactionGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
let TransactionGateway = class TransactionGateway {
    server;
    tenantRooms = new Map();
    handleConnection(client) {
        const tenantId = client.handshake.query.tenantId;
        if (tenantId) {
            client.join(`tenant-${tenantId}`);
            if (!this.tenantRooms.has(tenantId)) {
                this.tenantRooms.set(tenantId, new Set());
            }
            this.tenantRooms.get(tenantId).add(client.id);
        }
    }
    handleDisconnect(client) {
        for (const [tenantId, clients] of this.tenantRooms.entries()) {
            if (clients.has(client.id)) {
                clients.delete(client.id);
                if (clients.size === 0)
                    this.tenantRooms.delete(tenantId);
                break;
            }
        }
    }
    notifyNewTransaction(tenantId, transaction) {
        this.server.to(`tenant-${tenantId}`).emit('transaction:new', transaction);
    }
    notifyFraudAlert(tenantId, alert) {
        this.server.to(`tenant-${tenantId}`).emit('fraud:alert', alert);
    }
    notifyShiftUpdate(tenantId, shift) {
        this.server.to(`tenant-${tenantId}`).emit('shift:update', shift);
    }
    handleSubscribeTenant(client, tenantId) {
        client.join(`tenant-${tenantId}`);
    }
};
exports.TransactionGateway = TransactionGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], TransactionGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('subscribe:tenant'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, String]),
    __metadata("design:returntype", void 0)
], TransactionGateway.prototype, "handleSubscribeTenant", null);
exports.TransactionGateway = TransactionGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: { origin: '*', credentials: true },
        namespace: '/realtime',
    })
], TransactionGateway);
//# sourceMappingURL=transaction.gateway.js.map