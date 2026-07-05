import { Controller, Post, Get, Body, Req, Query, UseGuards } from '@nestjs/common';
import { TenantGuard } from '../tenant/tenant.guard';
import { TenantId } from '../tenant/tenant.decorator';
import { Roles } from '../common/roles.decorator';
import { ShiftService } from './shift.service';

@Controller('shifts')
@UseGuards(TenantGuard)
export class ShiftController {
  constructor(private shiftService: ShiftService) {}

  @Post('open')
  @Roles('CASHIER', 'OWNER', 'SUPERVISOR')
  openShift(
    @TenantId() tenantId: string,
    @Body('openingBalance') openingBalance: number,
    @Req() req: any,
  ) {
    return this.shiftService.openShift(tenantId, req.user.id, openingBalance);
  }

  @Post('close')
  @Roles('CASHIER', 'OWNER', 'SUPERVISOR')
  closeShift(
    @TenantId() tenantId: string,
    @Body('closingBalance') closingBalance: number,
    @Body('notes') notes: string,
    @Req() req: any,
  ) {
    return this.shiftService.closeShift(tenantId, req.user.id, closingBalance, notes);
  }

  @Get('current')
  @Roles('CASHIER', 'OWNER', 'SUPERVISOR')
  getCurrent(@TenantId() tenantId: string, @Req() req: any) {
    return this.shiftService.getCurrentShift(tenantId, req.user.id);
  }

  @Get()
  @Roles('OWNER')
  getAll(
    @TenantId() tenantId: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    return this.shiftService.getShifts(tenantId, Number(skip) || 0, Number(take) || 50);
  }
}
