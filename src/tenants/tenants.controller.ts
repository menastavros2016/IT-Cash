import { Controller, Get, Post, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { TenantsService } from './tenants.service';
import { SuperAdmin } from '../common/super-admin.decorator';
import { Public } from '../common/public.decorator';

@Controller('tenants')
export class TenantsController {
  constructor(private tenantsService: TenantsService) {}

  @Public()
  @Post('trial')
  trial(@Body() body: { name: string; code: string; email: string; password: string; ownerName: string }) {
    return this.tenantsService.createTrial(body);
  }

  @Get()
  @SuperAdmin()
  getAll() {
    return this.tenantsService.getAll();
  }

  @Get(':id')
  @SuperAdmin()
  getById(@Param('id') id: string) {
    return this.tenantsService.getById(id);
  }

  @Post()
  @SuperAdmin()
  create(@Body() body: { name: string; code: string; email: string; password: string; ownerName: string }) {
    return this.tenantsService.create(body);
  }

  @Patch(':id/subscription')
  @SuperAdmin()
  setSubscription(
    @Param('id') id: string,
    @Body() body: { plan: string; startDate: string; endDate: string },
  ) {
    return this.tenantsService.setSubscription(id, body);
  }

  @Patch(':id/toggle-status')
  @SuperAdmin()
  toggleStatus(@Param('id') id: string) {
    return this.tenantsService.toggleStatus(id);
  }
}