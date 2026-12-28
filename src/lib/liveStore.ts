import { LIVE_CHANNELS, LiveChannel } from '@/data/liveStreams';
import { prisma } from '@/lib/prisma';

// In-memory cache & fallback when database is offline (e.g., local dev without port 5432 access)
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

export async function getLiveChannelsWithStatus(): Promise<{
  channels: LiveChannel[];
  persisted: boolean;
}> {
  try {
    const rows = await Promise.race([
      prisma.liveChannelConfig.findMany(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('LiveChannelConfig read timeout')), 4500)
      ),
    ]);

    if (!rows || rows.length === 0) {
      return { channels: channelStore.map((c) => ({ ...c })), persisted: true };
    }

    const rowMap = new Map(rows.map((r) => [r.id, r]));
    const merged = channelStore.map((base, idx) => {
      const dbRow = rowMap.get(base.id);
      if (dbRow) {
        const next = mergeRow(base, dbRow);
        channelStore[idx] = { ...next };
        return next;
      }
      return { ...base };
    });

    return { channels: merged, persisted: true };
  } catch (err) {
    console.warn('getLiveChannels DB fallback:', (err as Error)?.message);
    return { channels: channelStore.map((c) => ({ ...c })), persisted: false };
  }
}

export async function getLiveChannels(): Promise<LiveChannel[]> {
  const { channels } = await getLiveChannelsWithStatus();
  return channels;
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
