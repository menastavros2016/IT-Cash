import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from './public.decorator';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SubscriptionGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user || !user.tenantId) return true;

    const subscription = await this.prisma.subscription.findUnique({
      where: { tenantId: user.tenantId },
    });

    if (!subscription) return true;

    if (subscription.status !== 'ACTIVE') {
      throw new ForbiddenException('Subscription is not active');
    }

    if (new Date() > new Date(subscription.endDate)) {
      await this.prisma.subscription.update({
        where: { id: subscription.id },
        data: { status: 'EXPIRED' },
      });
      throw new ForbiddenException('Subscription has expired');
    }

    return true;
  }
}