import { AuthService } from './auth.service';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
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
