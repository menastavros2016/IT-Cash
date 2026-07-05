import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async get(tenantId: string, key: string) {
    const setting = await this.prisma.setting.findUnique({
      where: { tenantId_key: { tenantId, key } },
    });
    return setting ? setting.value : null;
  }

  async getAll(tenantId: string) {
    const settings = await this.prisma.setting.findMany({ where: { tenantId } });
    return settings.reduce((acc, s) => ({ ...acc, [s.key]: s.value }), {});
  }

  async set(tenantId: string, key: string, value: any) {
    return this.prisma.setting.upsert({
      where: { tenantId_key: { tenantId, key } },
      create: { tenantId, key, value },
      update: { value },
    });
  }

  async setMany(tenantId: string, data: Record<string, any>) {
    for (const [key, value] of Object.entries(data)) {
      await this.set(tenantId, key, value);
    }
    return this.getAll(tenantId);
  }
}
