import { NextResponse } from 'next/server';
import os from 'os';

export const dynamic = 'force-dynamic';

export async function GET() {
  const hostname = process.env.SERVER_NAME || os.hostname() || 'cloud-ws01';
  return NextResponse.json({
    status: 'ok',
    server: hostname,
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    platform: process.platform,
  });
}
