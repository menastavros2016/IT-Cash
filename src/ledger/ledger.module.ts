import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { SettingsModule } from '../settings/settings.module';
import { LedgerService } from './ledger.service';
import { LedgerController } from './ledger.controller';
import { CustomerModule } from '../customer/customer.module';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [PrismaModule, SettingsModule, CustomerModule, NotificationModule],
  controllers: [LedgerController],
  providers: [LedgerService],
  exports: [LedgerService],
})
export class LedgerModule {}
