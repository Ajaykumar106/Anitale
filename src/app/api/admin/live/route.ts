import { NextResponse } from 'next/server';
import { withRoleProtection } from '@/lib/rbac';
import { getLiveChannels, updateLiveChannel } from '@/lib/liveStore';

export async function GET(req: Request) {
  return withRoleProtection(req, 'ADMIN', async () => {
    return NextResponse.json({ channels: getLiveChannels() });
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
      const updated = updateLiveChannel(String(id), {
        ...(typeof patch.nowPlaying === 'string' && { nowPlaying: patch.nowPlaying.trim() }),
        ...(typeof patch.bannerImage === 'string' && { bannerImage: patch.bannerImage.trim() }),
        ...(typeof patch.audio === 'string' && { audio: patch.audio.trim() }),
        ...(typeof patch.quality === 'string' && { quality: patch.quality.trim() }),
        ...(typeof patch.scheduleNote === 'string' && { scheduleNote: patch.scheduleNote.trim() }),
        ...(typeof patch.streamEmbedUrl === 'string' && { streamEmbedUrl: patch.streamEmbedUrl.trim() }),
        ...(typeof patch.scheduledStartAt === 'string' && { scheduledStartAt: patch.scheduledStartAt }),
        ...(typeof patch.durationMinutes === 'number' && { durationMinutes: Math.max(1, patch.durationMinutes) }),
        ...(typeof patch.breakStartMinute === 'number' && { breakStartMinute: Math.max(0, patch.breakStartMinute) }),
        ...(typeof patch.breakDurationMinutes === 'number' && { breakDurationMinutes: Math.max(0, patch.breakDurationMinutes) }),
        ...(typeof patch.isLive === 'boolean' && { isLive: patch.isLive }),
        ...(typeof patch.subscriberOnly === 'boolean' && { subscriberOnly: patch.subscriberOnly }),
      });
      if (!updated) {
        return NextResponse.json({ error: 'Channel not found' }, { status: 404 });
      }
      return NextResponse.json({ channel: updated, channels: getLiveChannels() });
    } catch {
      return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
    }
  });
}
