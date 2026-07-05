import { ShiftService } from './shift.service';
export declare class ShiftController {
    private shiftService;
    constructor(shiftService: ShiftService);
    openShift(tenantId: string, openingBalance: number, req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        status: import("@prisma/client").$Enums.ShiftStatus;
        userId: string;
        openedAt: Date;
        closedAt: Date | null;
        openingBalance: import("@prisma/client-runtime-utils").Decimal;
        closingBalance: import("@prisma/client-runtime-utils").Decimal | null;
        notes: string | null;
    }>;
    closeShift(tenantId: string, closingBalance: number, notes: string, req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        status: import("@prisma/client").$Enums.ShiftStatus;
        userId: string;
        openedAt: Date;
        closedAt: Date | null;
        openingBalance: import("@prisma/client-runtime-utils").Decimal;
        closingBalance: import("@prisma/client-runtime-utils").Decimal | null;
        notes: string | null;
    }>;
    getCurrent(tenantId: string, req: any): Promise<any>;
    getAll(tenantId: string, skip?: string, take?: string): Promise<any[]>;
}
