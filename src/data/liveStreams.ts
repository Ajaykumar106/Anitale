export interface LiveChannel {
  id: string;
  name: string;
  nowPlaying: string;
  bannerImage: string;
  audio: string;
  quality: string;
  isLive: boolean;
  subscriberOnly: boolean;
  scheduledStartAt?: string; // ISO timestamp for timed broadcast
  durationMinutes: number; // Total stream duration before auto-ending ("THE END")
  breakStartMinute?: number; // Minute offset from start when interval break begins
  breakDurationMinutes?: number; // Length of interval break in minutes
  scheduleNote: string;
  streamEmbedUrl?: string;
}

export interface DemandRequest {
  id: string;
  title: string;
  audio: 'Hindi Dub' | 'Dual Audio (HI + EN)' | 'English' | 'Japanese Sub';
  votes: number;
  requestedBy: string;
  status: 'Queued' | 'Scheduled Tonight' | 'Live Now';
}

export const LIVE_CHANNELS: LiveChannel[] = [
  {
    id: 'ch-premiere',
    name: 'Anitale Live Room 1',
    nowPlaying: 'Solo Leveling Season 1',
    bannerImage: 'https://image.tmdb.org/t/p/w1280/xMNH87maNLt9n2bMDYeI6db5VFm.jpg',
    audio: 'Hindi + English Dual Audio',
    quality: '1080p HD',
    isLive: true,
    subscriberOnly: false,
    durationMinutes: 120,
    breakStartMinute: 60,
    breakDurationMinutes: 5,
    scheduleNote: 'Solo Leveling Season 1 will be live from Today, 17 Dec at 7:00 PM IST (5m break at 8:00 PM)',
  },
  {
    id: 'ch-vip-cinema',
    name: 'Subscriber Cinema Hall',
    nowPlaying: 'Avengers: Endgame',
    bannerImage: 'https://image.tmdb.org/t/p/w1280/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg',
    audio: 'Hindi Dub / Original 5.1',
    quality: '1080p / 4K',
    isLive: true,
    subscriberOnly: true,
    durationMinutes: 180,
    breakStartMinute: 90,
    breakDurationMinutes: 5,
    scheduleNote: 'Avengers: Endgame will be live from Today, 17 Dec at 8:30 PM IST (Pass Members)',
  },
  {
    id: 'ch-anime-live',
    name: 'Anime Hindi Marathon',
    nowPlaying: 'Naruto Shippuden Special',
    bannerImage: 'https://image.tmdb.org/t/p/w1280/z0YhJvomqedHF85bplUJEotkN5l.jpg',
    audio: 'Hindi Dub',
    quality: '1080p HD',
    isLive: false,
    subscriberOnly: false,
    scheduledStartAt: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
    durationMinutes: 120,
    breakStartMinute: 55,
    breakDurationMinutes: 10,
    scheduleNote: 'Naruto Shippuden Special will be live from Tomorrow, 18 Dec at 9:30 PM IST (10m break at min 55)',
  },
];

export const INITIAL_DEMANDS: DemandRequest[] = [
  {
    id: 'dem-1',
    title: 'Solo Leveling Season 2 (Hindi Dub)',
    audio: 'Hindi Dub',
    votes: 48,
    requestedBy: 'Aarav',
    status: 'Scheduled Tonight',
  },
  {
    id: 'dem-2',
    title: 'Dune: Part Two',
    audio: 'Dual Audio (HI + EN)',
    votes: 36,
    requestedBy: 'Riya',
    status: 'Queued',
  },
  {
    id: 'dem-3',
    title: 'Demon Slayer: Infinity Castle Special',
    audio: 'Hindi Dub',
    votes: 29,
    requestedBy: 'Kabir',
    status: 'Queued',
  },
];
