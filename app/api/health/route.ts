import { NextResponse } from 'next/server';
import os from 'os';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  const hostname = process.env.SERVER_NAME || os.hostname() || 'cloud-ws01';

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: 'ok',
      db: 'connected',
      server: hostname,
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      platform: process.platform,
    });
  } catch (error) {
    console.error('Health check DB error:', error);
    return NextResponse.json(
      {
        status: 'degraded',
        db: 'disconnected',
        server: hostname,
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
