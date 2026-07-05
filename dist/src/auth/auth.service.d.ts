import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
export declare class AuthService {
    private prisma;
    private jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    register(tenantCode: string, tenantName: string, email: string, password: string, name: string): Promise<{
        token: string;
        user: {
            id: string;
            email: string;
            name: string;
            role: string;
            permissions: import("@prisma/client/runtime/client").JsonValue;
            tenantId: string;
            isSuperAdmin: boolean;
        };
    }>;
    login(email: string, password: string): Promise<{
        token: string;
        user: {
            id: string;
            email: string;
            name: string;
            role: string;
            permissions: import("@prisma/client/runtime/client").JsonValue;
            tenantId: string;
            isSuperAdmin: boolean;
        };
    }>;
}
