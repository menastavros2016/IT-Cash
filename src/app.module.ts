import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { TenantModule } from './tenant/tenant.module';
import { AuthModule } from './auth/auth.module';
import { LedgerModule } from './ledger/ledger.module';
import { SmsParserModule } from './sms-parser/sms-parser.module';
import { ShiftModule } from './shift/shift.module';
import { FraudDetectionModule } from './fraud-detection/fraud-detection.module';
import { ReconciliationModule } from './reconciliation/reconciliation.module';
import { SettingsModule } from './settings/settings.module';
import { GatewayModule } from './gateway/gateway.module';
import { CustomerModule } from './customer/customer.module';
import { TenantsModule } from './tenants/tenants.module';
import { UsersModule } from './users/users.module';
import { RolesModule } from './roles/roles.module';
import { NotificationModule } from './notification/notification.module';
import { JwtGuard } from './common/jwt.guard';
import { RolesGuard } from './common/roles.guard';
import { SuperAdminGuard } from './common/super-admin.guard';
import { SubscriptionGuard } from './common/subscription.guard';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    TenantModule,
    AuthModule,
    LedgerModule,
    SmsParserModule,
    ShiftModule,
    FraudDetectionModule,
    ReconciliationModule,
    SettingsModule,
    GatewayModule,
    CustomerModule,
    TenantsModule,
    UsersModule,
    RolesModule,
    NotificationModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: JwtGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: SuperAdminGuard },
    { provide: APP_GUARD, useClass: SubscriptionGuard },
  ],
})
export class AppModule {}
