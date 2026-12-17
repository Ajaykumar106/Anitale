import { NextResponse } from 'next/server';
import { getLiveChannels } from '@/lib/liveStore';

export async function GET() {
  return NextResponse.json({ channels: getLiveChannels() });
}
