"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { LiveChannel } from '@/data/liveStreams';
import { Button } from '@/components/ui/button';
import {
  Radio,
  Save,
  CheckCircle2,
  Clock,
  Crown,
  Coffee,
  Play,
  ExternalLink,
  Rocket,
  Timer,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { LiveVideoPlayer, SAMPLE_DEMO_VIDEO_URL } from '@/components/live/LiveVideoPlayer';
import { computeBroadcastState } from '@/lib/liveBroadcast';

interface AdminLiveControllerProps {
  initialChannels: LiveChannel[];
}

function toLocalDateTimeInput(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function AdminLiveController({ initialChannels }: AdminLiveControllerProps) {
  const [channels, setChannels] = useState<LiveChannel[]>(initialChannels);
  const [selectedId, setSelectedId] = useState(initialChannels[0]?.id || 'ch-premiere');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const active = channels.find((c) => c.id === selectedId) || channels[0];
  const liveState = active
    ? computeBroadcastState(active, nowMs, 'AUTO')
    : { phase: 'UPCOMING' as const, countdownLabel: null, playbackOffsetSeconds: 0 };

  const updateField = <K extends keyof LiveChannel>(key: K, value: LiveChannel[K]) => {
    setChannels((prev) =>
      prev.map((ch) => (ch.id === active.id ? { ...ch, [key]: value } : ch))
    );
  };

  const publishChannelPayload = async (payload: LiveChannel, noticeText?: string) => {
    setSaving(true);
    setSavedNotice('');
    try {
      const res = await fetch('/api/admin/live', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.channels)) {
        setChannels(data.channels);
        setSavedNotice(
          noticeText || `Published "${payload.nowPlaying}" — live on /live.`
        );
      } else {
        setSavedNotice(data.error || 'Failed to save changes.');
      }
    } catch {
      setSavedNotice('Network error while saving.');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active) return;
    await publishChannelPayload({
      ...active,
      scheduledStartAt: active.scheduledStartAt ?? undefined,
    });
  };

  const handleLaunchInOneMinute = async () => {
    if (!active) return;
    const launchAt = new Date(Date.now() + 60 * 1000);
    const timeLabel = launchAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const nextChannel: LiveChannel = {
      ...active,
      isLive: true,
      subscriberOnly: false,
      streamEmbedUrl: active.streamEmbedUrl?.trim() || SAMPLE_DEMO_VIDEO_URL,
      scheduledStartAt: launchAt.toISOString(),
      durationMinutes: Math.max(10, active.durationMinutes || 120),
      breakStartMinute: active.breakStartMinute || 5,
      breakDurationMinutes: active.breakDurationMinutes || 1,
      scheduleNote: `${active.nowPlaying} starts LIVE at ${timeLabel} (1 min countdown)`,
    };
    setChannels((prev) => prev.map((ch) => (ch.id === active.id ? nextChannel : ch)));
    await publishChannelPayload(
      nextChannel,
      `1-Minute countdown started! Auto-streaming at ${timeLabel} here and on /live.`
    );
  };

  const handleGoLiveNow = async () => {
    if (!active) return;
    const nextChannel: LiveChannel = {
      ...active,
      isLive: true,
      streamEmbedUrl: active.streamEmbedUrl?.trim() || SAMPLE_DEMO_VIDEO_URL,
      scheduledStartAt: new Date(Date.now() - 2000).toISOString(),
      scheduleNote: `${active.nowPlaying} is STREAMING LIVE NOW (${active.audio})`,
    };
    setChannels((prev) => prev.map((ch) => (ch.id === active.id ? nextChannel : ch)));
    await publishChannelPayload(
      nextChannel,
      `LIVE NOW! "${nextChannel.nowPlaying}" is streaming here and on /live.`
    );
  };

  if (!active) return null;

  return (
    <div className="space-y-6">
      {/* Quick Launch & Sync Actions */}
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-2">
          <Rocket className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{active.name} — Controls Sync Directly to /live</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            disabled={saving}
            onClick={handleLaunchInOneMinute}
            className="gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs"
          >
            <Timer className="w-4 h-4" />
            Launch in 1 Min
          </Button>
          <Button
            type="button"
            disabled={saving}
            onClick={handleGoLiveNow}
            className="gap-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs"
          >
            <Play className="w-4 h-4 fill-current" />
            Go Live Now
          </Button>
          <Link href="/live" target="_blank">
            <Button type="button" variant="outline" className="gap-1.5 rounded-xl text-xs font-bold">
              Open /live
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Live Broadcast Monitor */}
      <div className="space-y-3 rounded-2xl border border-border p-4 sm:p-5 bg-card/80 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-bold flex items-center gap-2">
            <Radio className="w-4 h-4 text-red-500 animate-pulse" />
            Admin Monitor — {active.nowPlaying}
          </h2>
          <span
            className={cn(
              'rounded-full px-3 py-1 text-[11px] font-bold border',
              liveState.phase === 'LIVE' && active.streamEmbedUrl
                ? 'bg-red-500/15 text-red-500 border-red-500/30'
                : liveState.phase === 'UPCOMING' && liveState.countdownLabel
                  ? 'bg-amber-500/15 text-amber-500 border-amber-500/30'
                  : 'bg-zinc-500/15 text-muted-foreground border-border'
            )}
          >
            {liveState.phase === 'UPCOMING' && liveState.countdownLabel
              ? `STARTS IN ${liveState.countdownLabel}`
              : liveState.phase === 'LIVE' && active.streamEmbedUrl
                ? 'STREAMING LIVE ON /live'
                : liveState.phase}
          </span>
        </div>

        <div className="aspect-video w-full max-w-4xl rounded-2xl overflow-hidden border border-border bg-black relative flex items-center justify-center">
          {liveState.phase === 'LIVE' && active.streamEmbedUrl ? (
            <LiveVideoPlayer
              url={active.streamEmbedUrl}
              title={active.nowPlaying}
              playbackOffsetSeconds={liveState.playbackOffsetSeconds}
            />
          ) : liveState.phase === 'UPCOMING' && liveState.countdownLabel ? (
            <div className="relative w-full h-full flex flex-col items-center justify-center text-center p-6">
              {active.bannerImage && (
                <img
                  src={active.bannerImage}
                  alt={active.nowPlaying}
                  className="absolute inset-0 w-full h-full object-cover opacity-35"
                />
              )}
              <div className="relative z-10 space-y-2 bg-black/75 border border-white/15 backdrop-blur-md rounded-2xl px-6 py-4">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Launching Automatically In
                </div>
                <div className="text-3xl sm:text-4xl font-mono font-extrabold text-white">
                  {liveState.countdownLabel}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center space-y-3">
              <p className="text-sm font-semibold text-zinc-200">
                No stream active on {active.name} ({liveState.phase}).
              </p>
              <Button
                type="button"
                size="sm"
                disabled={saving}
                onClick={handleLaunchInOneMinute}
                className="gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold"
              >
                <Timer className="w-3.5 h-3.5" />
                Launch in 1 Min
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Room Switcher */}
      <div className="flex flex-wrap gap-2">
        {channels.map((ch) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => setSelectedId(ch.id)}
            className={cn(
              'px-3.5 py-2 rounded-xl text-xs font-bold border transition-all inline-flex items-center gap-2',
              ch.id === active.id
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-background text-foreground border-border hover:bg-accent'
            )}
          >
            <span className={cn('w-2 h-2 rounded-full', ch.isLive ? 'bg-red-500' : 'bg-zinc-400')} />
            {ch.name}
          </button>
        ))}
      </div>

      {/* Essential Channel Controls Form */}
      <form onSubmit={handleSave} className="space-y-4 border rounded-2xl p-5 bg-background/60">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold">Title</label>
            <input
              type="text"
              value={active.nowPlaying}
              onChange={(e) => updateField('nowPlaying', e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold">Video URL (MP4 / .m3u8 / YouTube / Drive)</label>
              <button
                type="button"
                onClick={() => updateField('streamEmbedUrl', SAMPLE_DEMO_VIDEO_URL)}
                className="text-[11px] font-bold text-primary hover:underline"
              >
                Use Demo MP4
              </button>
            </div>
            <input
              type="url"
              value={active.streamEmbedUrl || ''}
              onChange={(e) => updateField('streamEmbedUrl', e.target.value)}
              placeholder="https://cdn.yoursite.com/movie.mp4 or YouTube link"
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-primary" />
                Start Date &amp; Time
              </label>
              {active.scheduledStartAt && (
                <button
                  type="button"
                  onClick={() => updateField('scheduledStartAt', undefined)}
                  className="text-[11px] font-semibold text-muted-foreground hover:text-foreground"
                >
                  Clear
                </button>
              )}
            </div>
            <input
              type="datetime-local"
              value={toLocalDateTimeInput(active.scheduledStartAt)}
              onChange={(e) =>
                updateField(
                  'scheduledStartAt',
                  e.target.value ? new Date(e.target.value).toISOString() : undefined
                )
              }
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold">Duration (m)</label>
              <input
                type="number"
                min={1}
                max={600}
                value={active.durationMinutes}
                onChange={(e) => updateField('durationMinutes', Number(e.target.value) || 120)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold flex items-center gap-1">
                <Coffee className="w-3 h-3 text-amber-500" />
                Break (m)
              </label>
              <input
                type="number"
                min={0}
                max={500}
                value={active.breakStartMinute ?? 0}
                onChange={(e) => updateField('breakStartMinute', Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold">Len (m)</label>
              <input
                type="number"
                min={0}
                max={60}
                value={active.breakDurationMinutes ?? 0}
                onChange={(e) => updateField('breakDurationMinutes', Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold">Audio Label</label>
            <input
              type="text"
              value={active.audio}
              onChange={(e) => updateField('audio', e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold">Banner Poster URL</label>
            <input
              type="url"
              value={active.bannerImage}
              onChange={(e) => updateField('bannerImage', e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-5">
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={active.isLive}
                onChange={(e) => updateField('isLive', e.target.checked)}
                className="rounded"
              />
              <Radio className="w-4 h-4 text-red-500" />
              Active
            </label>

            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={active.subscriberOnly}
                onChange={(e) => updateField('subscriberOnly', e.target.checked)}
                className="rounded"
              />
              <Crown className="w-4 h-4 text-amber-500" />
              Pass Only
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-500">
                <CheckCircle2 className="w-4 h-4" />
                {savedNotice}
              </span>
            )}
            <Button type="submit" disabled={saving} className="gap-2 rounded-xl font-bold">
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Publish Changes'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
