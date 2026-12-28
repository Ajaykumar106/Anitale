import { NextResponse } from 'next/server';
import { getLiveChannelsWithStatus } from '@/lib/liveStore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const { channels, persisted } = await getLiveChannelsWithStatus();
  return NextResponse.json(
    { channels, persisted },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      },
    }
  );
}
