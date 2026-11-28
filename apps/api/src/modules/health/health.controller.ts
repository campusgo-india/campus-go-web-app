import { Controller, Get, Inject } from '@nestjs/common';
import type { PrismaClient } from '@campusgo/database';
import { Public } from '../../common/decorators';
import { PRISMA } from '../../common/prisma.module';

@Controller('health')
export class HealthController {
  constructor(@Inject(PRISMA) private readonly prisma: PrismaClient) {}

  /**
   * Always returns 200 so the host does not restart the API when the DB is down.
   * The lightweight query also counts as DB activity, which helps keep Supabase's
   * free-tier project from being auto-paused when an uptime monitor pings this route.
   */
  @Public()
  @Get()
  async check() {
    let db: 'up' | 'down' = 'up';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      db = 'down';
    }
    return { data: { status: 'ok', db, timestamp: new Date().toISOString() } };
  }
}
