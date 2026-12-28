import { NextResponse } from 'next/server';
import { getLiveChannels } from '@/lib/liveStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  const channels = await getLiveChannels();
  return NextResponse.json({ channels });
}
