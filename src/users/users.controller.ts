import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { TenantGuard } from '../tenant/tenant.guard';
import { TenantId } from '../tenant/tenant.decorator';
import { Roles } from '../common/roles.decorator';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(TenantGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @Roles('OWNER')
  getAll(@TenantId() tenantId: string) {
    return this.usersService.findAll(tenantId);
  }

  @Get(':id')
  @Roles('OWNER')
  getOne(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.usersService.findOne(tenantId, id);
  }

  @Post()
  @Roles('OWNER')
  create(
    @TenantId() tenantId: string,
    @Body() body: { email: string; password: string; name: string; roleId: string },
  ) {
    return this.usersService.create(tenantId, body);
  }

  @Patch(':id')
  @Roles('OWNER')
  update(
    @TenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: { email?: string; name?: string; roleId?: string; isActive?: boolean; password?: string },
  ) {
    return this.usersService.update(tenantId, id, body);
  }

  @Delete(':id')
  @Roles('OWNER')
  remove(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.usersService.remove(tenantId, id);
  }
}