import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { TenantGuard } from '../tenant/tenant.guard';
import { TenantId } from '../tenant/tenant.decorator';
import { Roles } from '../common/roles.decorator';
import { SettingsService } from './settings.service';

@Controller('settings')
@UseGuards(TenantGuard)
export class SettingsController {
  constructor(private settingsService: SettingsService) {}

  @Get()
  @Roles('OWNER')
  getAll(@TenantId() tenantId: string) {
    return this.settingsService.getAll(tenantId);
  }

  @Post()
  @Roles('OWNER')
  setMany(@TenantId() tenantId: string, @Body() body: Record<string, any>) {
    return this.settingsService.setMany(tenantId, body);
  }
}
