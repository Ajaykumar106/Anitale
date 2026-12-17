"use client";

import React, { useState } from 'react';
import { LiveChannel, DemandRequest } from '@/data/liveStreams';
import { Button } from '@/components/ui/button';
import { Radio, Save, CheckCircle2, Clock, Crown, Tv, Coffee } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AdminLiveControllerProps {
  initialChannels: LiveChannel[];
  initialDemands: DemandRequest[];
}

export function AdminLiveController({
  initialChannels,
  initialDemands,
}: AdminLiveControllerProps) {
  const [channels, setChannels] = useState<LiveChannel[]>(initialChannels);
  const [selectedId, setSelectedId] = useState(initialChannels[0]?.id || 'ch-premiere');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const active = channels.find((c) => c.id === selectedId) || channels[0];

  const updateField = <K extends keyof LiveChannel>(key: K, value: LiveChannel[K]) => {
    setChannels((prev) =>
      prev.map((ch) => (ch.id === active.id ? { ...ch, [key]: value } : ch))
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active) return;
    setSaving(true);
    setSavedNotice('');
    try {
      const res = await fetch('/api/admin/live', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(active),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.channels)) {
        setChannels(data.channels);
        setSavedNotice(`Saved "${active.nowPlaying}" — automated Start / Break / The End timer is active!`);
      } else {
        setSavedNotice(data.error || 'Failed to save changes.');
      }
    } catch {
      setSavedNotice('Network error while saving.');
    } finally {
      setSaving(false);
    }
  };

  const loadDemandIntoRoom = (demand: DemandRequest) => {
    updateField('nowPlaying', demand.title);
    updateField('audio', demand.audio);
    updateField('scheduleNote', `${demand.title} — Requested by ${demand.requestedBy} (${demand.votes} votes)`);
  };

  if (!active) return null;

  return (
    <div className="space-y-8">
      {/* Storage Capacity & Hosting Guide */}
      <div className="rounded-2xl border border-indigo-500/25 bg-indigo-500/10 p-4 text-xs sm:text-sm space-y-1.5">
        <div className="font-bold text-foreground">Video Upload &amp; Storage Capacity Guide</div>
        <p className="text-muted-foreground">
          • <strong>Neon Free Object Storage:</strong> <strong>5 GB</strong> total per project (max <strong>5 GiB</strong> single upload / <strong>10 GiB</strong> multipart via S3 API, or 100 MiB via CLI) — best for ~2–4 compressed 720p/1080p movies at a time.
        </p>
        <p className="text-muted-foreground">
          • <strong>For Larger Movie Libraries:</strong> Use <strong>Cloudflare R2</strong> (10 GB free + 0 egress bandwidth fee) or <strong>Bunny.net Stream</strong> (~$0.01/GB) and paste the `.mp4` / `.m3u8` URL below.
        </p>
      </div>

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
            <label className="text-xs font-bold">
              Hosted Video / Stream URL (Cloudflare R2 / Bunny HLS `.m3u8` / MP4 / YouTube)
            </label>
            <input
              type="url"
              value={active.streamEmbedUrl || ''}
              onChange={(e) => updateField('streamEmbedUrl', e.target.value)}
              placeholder="https://cdn.yoursite.com/movie.mp4"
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
            <label className="text-xs font-bold flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-primary" />
              Scheduled Start Date &amp; Time
            </label>
            <input
              type="datetime-local"
              value={active.scheduledStartAt ? active.scheduledStartAt.slice(0, 16) : ''}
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

        <div className="flex items-center gap-4 pt-2">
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
