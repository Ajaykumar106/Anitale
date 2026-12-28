import { LIVE_CHANNELS, LiveChannel } from '@/data/liveStreams';
import { prisma } from '@/lib/prisma';

// In-memory fallback when database is unavailable (e.g., local offline dev)
const channelStore: LiveChannel[] = LIVE_CHANNELS.map((c) => ({ ...c }));

function mergeRow(base: LiveChannel, row: {
  id: string;
  name: string;
  nowPlaying: string;
  bannerImage: string;
  audio: string;
  quality: string;
  isLive: boolean;
  subscriberOnly: boolean;
  scheduledStartAt: string | null;
  durationMinutes: number;
  breakStartMinute: number;
  breakDurationMinutes: number;
  scheduleNote: string;
  streamEmbedUrl: string | null;
}): LiveChannel {
  return {
    ...base,
    id: row.id,
    name: row.name,
    nowPlaying: row.nowPlaying,
    bannerImage: row.bannerImage,
    audio: row.audio,
    quality: row.quality,
    isLive: row.isLive,
    subscriberOnly: row.subscriberOnly,
    scheduledStartAt: row.scheduledStartAt ?? undefined,
    durationMinutes: row.durationMinutes,
    breakStartMinute: row.breakStartMinute,
    breakDurationMinutes: row.breakDurationMinutes,
    scheduleNote: row.scheduleNote,
    streamEmbedUrl: row.streamEmbedUrl ?? undefined,
  };
}

export async function getLiveChannels(): Promise<LiveChannel[]> {
  try {
    const rows = await Promise.race([
      prisma.liveChannelConfig.findMany(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('LiveChannelConfig read timeout')), 800)
      ),
    ]);

    if (!rows || rows.length === 0) {
      return channelStore.map((c) => ({ ...c }));
    }

    const rowMap = new Map(rows.map((r) => [r.id, r]));
    return channelStore.map((base) => {
      const dbRow = rowMap.get(base.id);
      return dbRow ? mergeRow(base, dbRow) : { ...base };
    });
  } catch {
    return channelStore.map((c) => ({ ...c }));
  }
}

export async function updateLiveChannel(
  id: string,
  patch: Partial<Omit<LiveChannel, 'id'>>
): Promise<LiveChannel | null> {
  const idx = channelStore.findIndex((c) => c.id === id);
  if (idx === -1) return null;

  const currentList = await getLiveChannels();
  const current = currentList.find((c) => c.id === id) || channelStore[idx];
  const merged: LiveChannel = {
    ...current,
    ...patch,
  };
  channelStore[idx] = { ...merged };

  try {
    await prisma.liveChannelConfig.upsert({
      where: { id },
      create: {
        id: merged.id,
        name: merged.name,
        nowPlaying: merged.nowPlaying,
        bannerImage: merged.bannerImage,
        audio: merged.audio,
        quality: merged.quality,
        isLive: merged.isLive,
        subscriberOnly: merged.subscriberOnly,
        scheduledStartAt: merged.scheduledStartAt ?? null,
        durationMinutes: merged.durationMinutes,
        breakStartMinute: merged.breakStartMinute ?? 0,
        breakDurationMinutes: merged.breakDurationMinutes ?? 0,
        scheduleNote: merged.scheduleNote,
        streamEmbedUrl: merged.streamEmbedUrl ?? null,
      },
      update: {
        name: merged.name,
        nowPlaying: merged.nowPlaying,
        bannerImage: merged.bannerImage,
        audio: merged.audio,
        quality: merged.quality,
        isLive: merged.isLive,
        subscriberOnly: merged.subscriberOnly,
        scheduledStartAt: merged.scheduledStartAt ?? null,
        durationMinutes: merged.durationMinutes,
        breakStartMinute: merged.breakStartMinute ?? 0,
        breakDurationMinutes: merged.breakDurationMinutes ?? 0,
        scheduleNote: merged.scheduleNote,
        streamEmbedUrl: merged.streamEmbedUrl ?? null,
      },
    });
  } catch (err) {
    console.warn('LiveChannelConfig DB upsert fallback to memory:', (err as Error)?.message);
  }

  return { ...merged };
}
