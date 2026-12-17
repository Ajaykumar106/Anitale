import { LIVE_CHANNELS, LiveChannel } from '@/data/liveStreams';

// Shared in-memory channel configuration updated via /admin/live (when authenticated as Admin)
const channelStore: LiveChannel[] = LIVE_CHANNELS.map((c) => ({ ...c }));

export function getLiveChannels(): LiveChannel[] {
  return channelStore.map((c) => ({ ...c }));
}

export function updateLiveChannel(
  id: string,
  patch: Partial<Omit<LiveChannel, 'id'>>
): LiveChannel | null {
  const idx = channelStore.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  channelStore[idx] = {
    ...channelStore[idx],
    ...patch,
  };
  return { ...channelStore[idx] };
}
