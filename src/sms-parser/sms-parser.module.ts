import { Module } from '@nestjs/common';
import { LedgerModule } from '../ledger/ledger.module';
import { SmsParserService } from './sms-parser.service';
import { SmsParserController } from './sms-parser.controller';

@Module({
  imports: [LedgerModule],
  controllers: [SmsParserController],
  providers: [SmsParserService],
  exports: [SmsParserService],
})
export class SmsParserModule {}
