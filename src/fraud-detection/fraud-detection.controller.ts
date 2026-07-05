import { Controller, Post, Get, Param, Query, UseGuards } from '@nestjs/common';
import { TenantGuard } from '../tenant/tenant.guard';
import { TenantId } from '../tenant/tenant.decorator';
import { Roles } from '../common/roles.decorator';
import { FraudDetectionService } from './fraud-detection.service';

@Controller('fraud')
@UseGuards(TenantGuard)
export class FraudDetectionController {
  constructor(private fraudService: FraudDetectionService) {}

  @Post('analyze/:transactionId')
  @Roles('OWNER')
  analyze(@TenantId() tenantId: string, @Param('transactionId') transactionId: string) {
    return this.fraudService.analyzeTransaction(tenantId, transactionId);
  }

  @Get('alerts')
  @Roles('OWNER')
  getAlerts(
    @TenantId() tenantId: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    return this.fraudService.getAlerts(tenantId, Number(skip) || 0, Number(take) || 50);
  }

  @Post('alerts/:id/resolve')
  @Roles('OWNER')
  resolve(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.fraudService.resolveAlert(tenantId, id);
  }
}
