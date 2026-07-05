import { Controller, Get, Post, Patch, Param, Query, Body, UseGuards, Req } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { TenantId } from '../tenant/tenant.decorator';
import { TenantGuard } from '../tenant/tenant.guard';
import { Roles } from '../common/roles.decorator';
import { NotificationType } from '@prisma/client';

@Controller('notifications')
@UseGuards(TenantGuard)
export class NotificationController {
  constructor(private service: NotificationService) {}

  @Get()
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  list(
    @TenantId() tenantId: string,
    @Req() req: any,
    @Query('isRead') isRead?: string,
    @Query('type') type?: NotificationType,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.service.list(tenantId, req.user.id, {
      isRead: isRead !== undefined ? isRead === 'true' : undefined,
      type,
      limit: limit ? Number(limit) : 50,
      offset: offset ? Number(offset) : 0,
    });
  }

  @Get('unread-count')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  async unreadCount(@TenantId() tenantId: string, @Req() req: any) {
    const count = await this.service.getUnreadCount(tenantId, req.user.id);
    return { count };
  }

  @Patch(':id/read')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  markRead(@Param('id') id: string, @Req() req: any) {
    return this.service.markRead(id, req.user.id);
  }

  @Patch('read-all')
  @Roles('OWNER', 'CASHIER', 'SUPERVISOR')
  markAllRead(@TenantId() tenantId: string, @Req() req: any) {
    return this.service.markAllRead(tenantId, req.user.id);
  }

  @Post('broadcast')
  @Roles('OWNER')
  broadcast(
    @TenantId() tenantId: string,
    @Body() body: { title: string; body?: string; linkUrl?: string },
  ) {
    return this.service.createForTenant({
      tenantId,
      type: 'SYSTEM_ANNOUNCEMENT' as NotificationType,
      ...body,
    });
  }
}
