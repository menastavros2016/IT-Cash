import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
export declare class TransactionGateway implements OnGatewayConnection, OnGatewayDisconnect {
    server: Server;
    private tenantRooms;
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    notifyNewTransaction(tenantId: string, transaction: any): void;
    notifyFraudAlert(tenantId: string, alert: any): void;
    notifyShiftUpdate(tenantId: string, shift: any): void;
    handleSubscribeTenant(client: Socket, tenantId: string): void;
}
