import { Controller, Get, Post, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { TenantGuard } from '../tenant/tenant.guard';
import { TenantId } from '../tenant/tenant.decorator';
import { Roles } from '../common/roles.decorator';
import { RolesService } from './roles.service';

@Controller('roles')
@UseGuards(TenantGuard)
export class RolesController {
  constructor(private rolesService: RolesService) {}

  @Get()
  @Roles('OWNER')
  getAll(@TenantId() tenantId: string) {
    return this.rolesService.findAll(tenantId);
  }

  @Get(':id')
  @Roles('OWNER')
  getOne(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.rolesService.findOne(tenantId, id);
  }

  @Post()
  @Roles('OWNER')
  create(
    @TenantId() tenantId: string,
    @Body() body: { name: string; permissions: string[] },
  ) {
    return this.rolesService.create(tenantId, body);
  }

  @Patch(':id')
  @Roles('OWNER')
  update(
    @TenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: { name?: string; permissions?: string[]; isActive?: boolean },
  ) {
    return this.rolesService.update(tenantId, id, body);
  }
}