"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { LiveChannel, DemandRequest } from '@/data/liveStreams';
import { Button } from '@/components/ui/button';
import {
  Radio,
  Save,
  CheckCircle2,
  Clock,
  Crown,
  Tv,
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
  initialDemands: DemandRequest[];
}

function toLocalDateTimeInput(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function AdminLiveController({
  initialChannels,
  initialDemands,
}: AdminLiveControllerProps) {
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
          noticeText ||
            `Saved "${payload.nowPlaying}" — synced to Neon DB & live on /live!`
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
      scheduleNote: `${active.nowPlaying} starts LIVE at ${timeLabel} (auto-launches in 1 min)`,
    };
    setChannels((prev) => prev.map((ch) => (ch.id === active.id ? nextChannel : ch)));
    await publishChannelPayload(
      nextChannel,
      `1-Minute Countdown Started! "${nextChannel.nowPlaying}" will begin streaming automatically at ${timeLabel} on both Admin Monitor and /live.`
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
      `LIVE NOW! "${nextChannel.nowPlaying}" is streaming immediately in Admin Monitor & public /live.`
    );
  };

  const loadDemandIntoRoom = (demand: DemandRequest) => {
    updateField('nowPlaying', demand.title);
    updateField('audio', demand.audio);
    updateField('scheduleNote', `${demand.title} — Requested by ${demand.requestedBy} (${demand.votes} votes)`);
  };

  if (!active) return null;

  return (
    <div className="space-y-8">
      {/* Quick 1-Minute Launch Bar + Public /live Sync Info */}
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-sm font-bold text-foreground flex items-center gap-2">
            <Rocket className="w-4 h-4 text-emerald-500" />
            Quick Live Test Controls — Syncs Instantly Between Admin &amp; Public `/live`
          </div>
          <p className="text-xs text-muted-foreground">
            Launch a verified test stream in <strong>1 minute</strong> (watch the countdown finish and auto-start in both Admin Monitor below and <Link href="/live" className="text-primary underline font-semibold">/live</Link>) or start immediately.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            type="button"
            disabled={saving}
            onClick={handleLaunchInOneMinute}
            className="gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs"
          >
            <Timer className="w-4 h-4" />
            Launch Video in 1 Min
          </Button>
          <Button
            type="button"
            disabled={saving}
            onClick={handleGoLiveNow}
            className="gap-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs"
          >
            <Play className="w-4 h-4 fill-current" />
            Go Live Now
          </Button>
          <Link href="/live" target="_blank">
            <Button type="button" variant="outline" className="gap-1.5 rounded-xl text-xs font-bold">
              Open Public /live
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Live Stream Dual Monitor inside Admin (reflects exact real-time viewer state on /live) */}
      <div className="space-y-3 rounded-2xl border border-border p-5 bg-card/80 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <Radio className="w-4 h-4 text-red-500 animate-pulse" />
              Live Broadcast Monitor — {active.name} ({active.nowPlaying})
            </h2>
            <p className="text-xs text-muted-foreground">
              {liveState.phase === 'UPCOMING' && liveState.countdownLabel
                ? `Scheduled countdown running: starts automatically in ${liveState.countdownLabel} on both Admin & /live.`
                : active.streamEmbedUrl
                  ? `Streaming URL active: ${active.streamEmbedUrl}`
                  : 'No Video URL saved yet. Click "Launch Video in 1 Min" or "Go Live Now" above to stream.'}
            </p>
          </div>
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
            <div className="relative w-full h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
              {active.bannerImage && (
                <img
                  src={active.bannerImage}
                  alt={active.nowPlaying}
                  className="absolute inset-0 w-full h-full object-cover opacity-35"
                />
              )}
              <div className="relative z-10 space-y-3 bg-black/75 border border-white/15 backdrop-blur-md rounded-2xl px-6 py-5 max-w-md">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                  <Timer className="w-4 h-4 animate-spin" />
                  1-Min Auto-Launch Countdown
                </div>
                <div className="text-3xl sm:text-4xl font-mono font-extrabold text-white">
                  {liveState.countdownLabel}
                </div>
                <p className="text-xs text-zinc-300">
                  As soon as this timer reaches 00s, video playback starts here AND on public <Link href="/live" target="_blank" className="underline text-amber-300">/live</Link>.
                </p>
              </div>
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
              <p className="text-sm font-semibold text-zinc-200">
                No video stream URL active right now on {active.name}.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  disabled={saving}
                  onClick={handleLaunchInOneMinute}
                  className="gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold"
                >
                  <Timer className="w-3.5 h-3.5" />
                  Launch Video in 1 Min
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={saving}
                  onClick={handleGoLiveNow}
                  className="gap-1.5 rounded-xl"
                >
                  <Play className="w-3.5 h-3.5" />
                  Stream Demo Now
                </Button>
              </div>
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
              'px-4 py-2 rounded-xl text-xs font-bold border transition-all inline-flex items-center gap-2',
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

      {/* Full Channel Edit Form */}
      <form onSubmit={handleSave} className="space-y-5 border rounded-2xl p-6 bg-background/60">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold">Broadcast Title</label>
            <input
              type="text"
              value={active.nowPlaying}
              onChange={(e) => updateField('nowPlaying', e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold">
                Hosted Video / Stream URL (MP4 / HLS `.m3u8` / YouTube / Drive)
              </label>
              <button
                type="button"
                onClick={() => updateField('streamEmbedUrl', SAMPLE_DEMO_VIDEO_URL)}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline"
              >
                <Play className="w-3 h-3" />
                Fill Working Demo MP4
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
            <label className="text-xs font-bold">Cinema Banner Image URL</label>
            <input
              type="url"
              value={active.bannerImage}
              onChange={(e) => updateField('bannerImage', e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-primary" />
                Scheduled Start Date &amp; Time (Local Time)
              </label>
              {active.scheduledStartAt && (
                <button
                  type="button"
                  onClick={() => updateField('scheduledStartAt', undefined)}
                  className="text-[11px] font-semibold text-muted-foreground hover:text-foreground"
                >
                  Clear Timer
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

          <div className="space-y-1.5">
            <label className="text-xs font-bold">Total Stream Duration (Minutes before THE END)</label>
            <input
              type="number"
              min={1}
              max={600}
              value={active.durationMinutes}
              onChange={(e) => updateField('durationMinutes', Number(e.target.value) || 120)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold flex items-center gap-1">
                <Coffee className="w-3.5 h-3.5 text-amber-500" />
                Break at Min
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
              <label className="text-xs font-bold">Break Length (Min)</label>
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
            <label className="text-xs font-bold">Audio Track Label</label>
            <input
              type="text"
              value={active.audio}
              onChange={(e) => updateField('audio', e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold">Below-Banner Day, Date &amp; Time Text</label>
            <input
              type="text"
              value={active.scheduleNote}
              onChange={(e) => updateField('scheduleNote', e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-2">
          <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={active.isLive}
              onChange={(e) => updateField('isLive', e.target.checked)}
              className="rounded"
            />
            <Radio className="w-4 h-4 text-red-500" />
            Channel Active
          </label>

          <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={active.subscriberOnly}
              onChange={(e) => updateField('subscriberOnly', e.target.checked)}
              className="rounded"
            />
            <Crown className="w-4 h-4 text-amber-500" />
            Subscriber Pass Only
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <Button type="submit" disabled={saving} className="gap-2 rounded-xl font-bold">
            <Save className="w-4 h-4" />
            {saving ? 'Publishing...' : 'Publish Timed Broadcast'}
          </Button>
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-500">
              <CheckCircle2 className="w-4 h-4" />
              {savedNotice}
            </span>
          )}
        </div>
      </form>

      {/* Storage Capacity & Hosting Guide */}
      <div className="rounded-2xl border border-indigo-500/25 bg-indigo-500/10 p-4 text-xs sm:text-sm space-y-1.5">
        <div className="font-bold text-foreground">Video Upload &amp; Storage Capacity Guide</div>
        <p className="text-muted-foreground">
          • <strong>Neon Free Object Storage:</strong> <strong>5 GB</strong> total per project — good for ~2–4 compressed 720p/1080p videos.
        </p>
        <p className="text-muted-foreground">
          • <strong>Scale Hosting:</strong> Use <strong>Cloudflare R2</strong> (10 GB free + $0 egress fees) or <strong>Bunny.net Stream</strong> (~$0.01/GB HLS) and paste the `.mp4` / `.m3u8` / YouTube Live URL above.
        </p>
      </div>

      {/* Viewer Demands Queue */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Tv className="w-5 h-5 text-primary" />
          Top Viewer Demands — Click to Load into Room
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {initialDemands.map((d) => (
            <div
              key={d.id}
              className="rounded-xl border p-4 flex items-center justify-between gap-3 bg-background/60"
            >
              <div>
                <div className="font-bold text-sm">{d.title}</div>
                <div className="text-xs text-muted-foreground">
                  {d.audio} • {d.votes} votes • {d.status}
                </div>
              </div>
              <Button type="button" size="sm" variant="outline" onClick={() => loadDemandIntoRoom(d)}>
                Load Title
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
