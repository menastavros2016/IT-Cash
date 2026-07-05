import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { CustomerService } from './customer.service';
import { TenantId } from '../tenant/tenant.decorator';
import { TenantGuard } from '../tenant/tenant.guard';
import { Roles } from '../common/roles.decorator';

@Controller('customers')
@UseGuards(TenantGuard)
export class CustomerController {
  constructor(private customerService: CustomerService) {}

  @Get()
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  search(
    @TenantId() tenantId: string,
    @Query('q') q?: string,
  ) {
    return this.customerService.search(tenantId, q);
  }

  @Get(':id')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  get(@Param('id') id: string) {
    return this.customerService.findById(id);
  }

  @Post()
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  create(
    @TenantId() tenantId: string,
    @Body() body: { name: string; phone?: string },
  ) {
    return this.customerService.create(tenantId, body);
  }

  @Patch(':id')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR', 'customers:manage')
  update(
    @Param('id') id: string,
    @Body() body: { name?: string; creditLimit?: number; dailyLimit?: number; monthlyLimit?: number; isActive?: boolean },
  ) {
    return this.customerService.update(id, body);
  }

  @Post(':id/phones')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  addPhone(
    @Param('id') id: string,
    @TenantId() tenantId: string,
    @Body() body: { phone: string },
  ) {
    return this.customerService.addPhone(id, tenantId, body.phone);
  }

  @Delete('phones/:phoneId')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  removePhone(@Param('phoneId') phoneId: string) {
    return this.customerService.removePhone(phoneId);
  }

  @Get(':id/statement')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  statement(@Param('id') id: string) {
    return this.customerService.getStatement(id);
  }
}
