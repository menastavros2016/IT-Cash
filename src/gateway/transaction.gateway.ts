import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: { origin: '*', credentials: true },
  namespace: '/realtime',
})
export class TransactionGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private tenantRooms = new Map<string, Set<string>>();

  handleConnection(client: Socket) {
    const tenantId = client.handshake.query.tenantId as string;
    if (tenantId) {
      client.join(`tenant-${tenantId}`);
      if (!this.tenantRooms.has(tenantId)) {
        this.tenantRooms.set(tenantId, new Set());
      }
      this.tenantRooms.get(tenantId)!.add(client.id);
    }
  }

  handleDisconnect(client: Socket) {
    for (const [tenantId, clients] of this.tenantRooms.entries()) {
      if (clients.has(client.id)) {
        clients.delete(client.id);
        if (clients.size === 0) this.tenantRooms.delete(tenantId);
        break;
      }
    }
  }

  notifyNewTransaction(tenantId: string, transaction: any) {
    this.server.to(`tenant-${tenantId}`).emit('transaction:new', transaction);
  }

  notifyFraudAlert(tenantId: string, alert: any) {
    this.server.to(`tenant-${tenantId}`).emit('fraud:alert', alert);
  }

  notifyShiftUpdate(tenantId: string, shift: any) {
    this.server.to(`tenant-${tenantId}`).emit('shift:update', shift);
  }

  @SubscribeMessage('subscribe:tenant')
  handleSubscribeTenant(client: Socket, tenantId: string) {
    client.join(`tenant-${tenantId}`);
  }
}
