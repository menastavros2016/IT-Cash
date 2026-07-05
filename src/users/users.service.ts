import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string) {
    return this.prisma.user.findMany({
      where: { tenantId },
      include: { role: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const user = await this.prisma.user.findFirst({
      where: { id, tenantId },
      include: { role: { select: { id: true, name: true, permissions: true } } },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async create(tenantId: string, data: { email: string; password: string; name: string; roleId: string }) {
    const existing = await this.prisma.user.findFirst({
      where: { tenantId, email: data.email },
    });
    if (existing) throw new ConflictException('Email already exists in this tenant');

    const role = await this.prisma.role.findFirst({
      where: { id: data.roleId, tenantId },
    });
    if (!role) throw new NotFoundException('Role not found');

    const passwordHash = await bcrypt.hash(data.password, 10);
    return this.prisma.user.create({
      data: { tenantId, email: data.email, passwordHash, name: data.name, roleId: data.roleId },
      include: { role: { select: { id: true, name: true } } },
    });
  }

  async update(tenantId: string, id: string, data: { email?: string; name?: string; roleId?: string; isActive?: boolean; password?: string }) {
    const user = await this.prisma.user.findFirst({ where: { id, tenantId } });
    if (!user) throw new NotFoundException('User not found');

    if (data.roleId) {
      const role = await this.prisma.role.findFirst({ where: { id: data.roleId, tenantId } });
      if (!role) throw new NotFoundException('Role not found');
    }

    const updateData: any = {};
    if (data.email) updateData.email = data.email;
    if (data.name) updateData.name = data.name;
    if (data.roleId) updateData.roleId = data.roleId;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;
    if (data.password) updateData.passwordHash = await bcrypt.hash(data.password, 10);

    return this.prisma.user.update({
      where: { id },
      data: updateData,
      include: { role: { select: { id: true, name: true } } },
    });
  }

  async remove(tenantId: string, id: string) {
    const user = await this.prisma.user.findFirst({ where: { id, tenantId } });
    if (!user) throw new NotFoundException('User not found');
    return this.prisma.user.delete({ where: { id } });
  }
}