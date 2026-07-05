import { Controller, Post, Get, Body, Query, UseGuards, NotFoundException } from '@nestjs/common';
import { TenantGuard } from '../tenant/tenant.guard';
import { TenantId } from '../tenant/tenant.decorator';
import { Roles } from '../common/roles.decorator';
import { Public } from '../common/public.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { SmsParserService } from './sms-parser.service';

@Controller('sms')
export class SmsParserController {
  constructor(
    private smsParserService: SmsParserService,
    private prisma: PrismaService,
  ) {}

  @Public()
  @Post('parse')
  async parse(
    @Body('message') message: string,
    @Body('sender') sender: string,
    @Body('tenantCode') tenantCode: string,
  ) {
    const tenant = await this.prisma.tenant.findUnique({ where: { code: tenantCode } });
    if (!tenant) throw new NotFoundException('Tenant not found');
    return this.smsParserService.parse(message, sender, tenant.id);
  }

  @Get('logs')
  @UseGuards(TenantGuard)
  @Roles('OWNER')
  getLogs(
    @TenantId() tenantId: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    return this.smsParserService.getSmsLogs(tenantId, Number(skip) || 0, Number(take) || 50);
  }
}
