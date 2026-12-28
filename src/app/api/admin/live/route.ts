import { NextResponse } from 'next/server';
import { withRoleProtection } from '@/lib/rbac';
import { getLiveChannels, updateLiveChannel } from '@/lib/liveStore';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  return withRoleProtection(req, 'ADMIN', async () => {
    const channels = await getLiveChannels();
    return NextResponse.json({ channels });
  });
}

export async function PATCH(req: Request) {
  return withRoleProtection(req, 'ADMIN', async (request) => {
    try {
      const body = await request.json();
      const { id, ...patch } = body;
      if (!id) {
        return NextResponse.json({ error: 'Channel id is required' }, { status: 400 });
      }
      const updated = await updateLiveChannel(String(id), {
        ...(typeof patch.nowPlaying === 'string' && { nowPlaying: patch.nowPlaying.trim() }),
        ...(typeof patch.bannerImage === 'string' && { bannerImage: patch.bannerImage.trim() }),
        ...(typeof patch.audio === 'string' && { audio: patch.audio.trim() }),
        ...(typeof patch.quality === 'string' && { quality: patch.quality.trim() }),
        ...(typeof patch.scheduleNote === 'string' && { scheduleNote: patch.scheduleNote.trim() }),
        ...(typeof patch.streamEmbedUrl === 'string' && {
          streamEmbedUrl: patch.streamEmbedUrl.trim() || undefined,
        }),
        ...(typeof patch.scheduledStartAt === 'string' && {
          scheduledStartAt: patch.scheduledStartAt || undefined,
        }),
        ...(patch.scheduledStartAt === null && { scheduledStartAt: undefined }),
        ...(typeof patch.durationMinutes === 'number' && { durationMinutes: Math.max(1, patch.durationMinutes) }),
        ...(typeof patch.breakStartMinute === 'number' && { breakStartMinute: Math.max(0, patch.breakStartMinute) }),
        ...(typeof patch.breakDurationMinutes === 'number' && { breakDurationMinutes: Math.max(0, patch.breakDurationMinutes) }),
        ...(typeof patch.isLive === 'boolean' && { isLive: patch.isLive }),
        ...(typeof patch.subscriberOnly === 'boolean' && { subscriberOnly: patch.subscriberOnly }),
      });
      if (!updated) {
        return NextResponse.json({ error: 'Channel not found' }, { status: 404 });
      }
      const channels = await getLiveChannels();
      return NextResponse.json({ channel: updated, channels });
    } catch {
      return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
    }
  });
}
