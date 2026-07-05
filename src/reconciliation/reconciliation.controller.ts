import { Controller, Post, Get, Body, Param, Query, UseGuards } from '@nestjs/common';
import { TenantGuard } from '../tenant/tenant.guard';
import { TenantId } from '../tenant/tenant.decorator';
import { Roles } from '../common/roles.decorator';
import { ReconciliationService } from './reconciliation.service';

@Controller('reconciliation')
@UseGuards(TenantGuard)
export class ReconciliationController {
  constructor(private reconciliationService: ReconciliationService) {}

  @Post()
  @Roles('OWNER')
  reconcile(
    @TenantId() tenantId: string,
    @Body('accountId') accountId: string,
    @Body('actualBalance') actualBalance: number,
    @Body('notes') notes: string,
  ) {
    return this.reconciliationService.reconcile(tenantId, accountId, actualBalance, notes);
  }

  @Get()
  @Roles('OWNER')
  getAll(
    @TenantId() tenantId: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    return this.reconciliationService.getReconciliations(tenantId, Number(skip) || 0, Number(take) || 50);
  }
}
