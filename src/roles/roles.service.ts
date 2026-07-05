import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string) {
    return this.prisma.role.findMany({
      where: { tenantId },
      include: { _count: { select: { users: true } } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const role = await this.prisma.role.findFirst({
      where: { id, tenantId },
      include: { _count: { select: { users: true } } },
    });
    if (!role) throw new NotFoundException('Role not found');
    return role;
  }

  async create(tenantId: string, data: { name: string; permissions: string[] }) {
    const existing = await this.prisma.role.findFirst({
      where: { tenantId, name: data.name },
    });
    if (existing) throw new ConflictException('Role name already exists');

    return this.prisma.role.create({
      data: { tenantId, name: data.name.toUpperCase(), permissions: data.permissions },
    });
  }

  async update(tenantId: string, id: string, data: { name?: string; permissions?: string[]; isActive?: boolean }) {
    const role = await this.prisma.role.findFirst({ where: { id, tenantId } });
    if (!role) throw new NotFoundException('Role not found');

    const updateData: any = {};
    if (data.name) updateData.name = data.name.toUpperCase();
    if (data.permissions) updateData.permissions = data.permissions;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;

    return this.prisma.role.update({
      where: { id },
      data: updateData,
    });
  }
}