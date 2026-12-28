import { LiveChannel } from '@/data/liveStreams';

export type BroadcastPhase = 'UPCOMING' | 'LIVE' | 'BREAK' | 'ENDED';

export function formatTimer(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hrs).padStart(2, '0')}h : ${String(mins).padStart(2, '0')}m : ${String(secs).padStart(2, '0')}s`;
}

export function computeBroadcastState(
  channel: LiveChannel,
  nowMs: number,
  previewMode: 'AUTO' | 'BREAK' | 'ENDED' = 'AUTO'
): {
  phase: BroadcastPhase;
  countdownLabel: string | null;
  playbackOffsetSeconds: number;
} {
  if (previewMode === 'BREAK') {
    return { phase: 'BREAK', countdownLabel: '04m : 45s', playbackOffsetSeconds: 0 };
  }
  if (previewMode === 'ENDED') {
    return { phase: 'ENDED', countdownLabel: null, playbackOffsetSeconds: 0 };
  }

  if (!channel.scheduledStartAt) {
    return {
      phase: channel.isLive ? 'LIVE' : 'UPCOMING',
      countdownLabel: null,
      playbackOffsetSeconds: 0,
    };
  }

  const startMs = new Date(channel.scheduledStartAt).getTime();
  if (isNaN(startMs)) {
    return {
      phase: channel.isLive ? 'LIVE' : 'UPCOMING',
      countdownLabel: null,
      playbackOffsetSeconds: 0,
    };
  }

  const diffFromStartSec = Math.floor((nowMs - startMs) / 1000);
  if (diffFromStartSec < 0) {
    return {
      phase: 'UPCOMING',
      countdownLabel: formatTimer(Math.abs(diffFromStartSec)),
      playbackOffsetSeconds: 0,
    };
  }

  if (!channel.isLive) {
    return { phase: 'UPCOMING', countdownLabel: null, playbackOffsetSeconds: 0 };
  }

  const totalDurationSec = (channel.durationMinutes || 120) * 60;
  if (diffFromStartSec >= totalDurationSec) {
    return { phase: 'ENDED', countdownLabel: null, playbackOffsetSeconds: 0 };
  }

  const breakStartSec = (channel.breakStartMinute || 0) * 60;
  const breakDurSec = (channel.breakDurationMinutes || 0) * 60;
  const breakEndSec = breakStartSec + breakDurSec;

  if (breakDurSec > 0 && diffFromStartSec >= breakStartSec && diffFromStartSec < breakEndSec) {
    return {
      phase: 'BREAK',
      countdownLabel: formatTimer(breakEndSec - diffFromStartSec),
      playbackOffsetSeconds: breakStartSec,
    };
  }

  const adjustedOffset =
    breakDurSec > 0 && diffFromStartSec >= breakEndSec
      ? diffFromStartSec - breakDurSec
      : diffFromStartSec;

  return {
    phase: 'LIVE',
    countdownLabel: formatTimer(totalDurationSec - diffFromStartSec),
    playbackOffsetSeconds: adjustedOffset,
  };
}
