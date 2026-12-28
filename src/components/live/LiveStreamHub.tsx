"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  LIVE_CHANNELS,
  LiveChannel,
  DemandRequest,
  INITIAL_DEMANDS,
} from '@/data/liveStreams';
import { Button } from '@/components/ui/button';
import {
  Radio,
  Crown,
  ThumbsUp,
  Send,
  Lock,
  CheckCircle2,
  Clock,
  Volume2,
  Film,
  ArrowRight,
  Coffee,
  Flag,
  ExternalLink,
  Maximize,
  Moon,
  Play,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { LiveVideoPlayer, SAMPLE_DEMO_VIDEO_URL } from '@/components/live/LiveVideoPlayer';
import { computeBroadcastState } from '@/lib/liveBroadcast';

const AUDIO_OPTIONS: DemandRequest['audio'][] = [
  'Hindi Dub',
  'Dual Audio (HI + EN)',
  'English',
  'Japanese Sub',
];

export function LiveStreamHub({ initialTitle = '' }: { initialTitle?: string }) {
  const [channels, setChannels] = useState<LiveChannel[]>(LIVE_CHANNELS);
  const [activeChannelId, setActiveChannelId] = useState<string>(LIVE_CHANNELS[0].id);
  const [hasPass, setHasPass] = useState(false);
  const [theatreLightsOff, setTheatreLightsOff] = useState(false);
  const [demoStreamActive, setDemoStreamActive] = useState(false);
  const [previewMode, setPreviewMode] = useState<'AUTO' | 'BREAK' | 'ENDED'>('AUTO');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [demands, setDemands] = useState<DemandRequest[]>(INITIAL_DEMANDS);
  const [requestTitle, setRequestTitle] = useState(initialTitle);
  const [requestAudio, setRequestAudio] = useState<DemandRequest['audio']>('Hindi Dub');
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [votedIds, setVotedIds] = useState<string[]>([]);

  useEffect(() => {
    const fetchChannels = () => {
      fetch('/api/live/channels', { cache: 'no-store' })
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d.channels) && d.channels.length > 0 && d.persisted !== false) {
            setChannels(d.channels);
          }
        })
        .catch(() => {});
    };

    fetchChannels();
    fetch('/api/live/demand')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.demands) && d.demands.length > 0) {
          setDemands(d.demands);
        }
      })
      .catch(() => {});

    // Sync channel updates from Admin every 10s so 1-min launches auto-start without page reload
    const channelPoll = setInterval(fetchChannels, 10000);
    return () => clearInterval(channelPoll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const activeChannel = channels.find((c) => c.id === activeChannelId) || channels[0];
  const broadcastState = computeBroadcastState(activeChannel, nowMs, previewMode);

  const handleSubmitDemand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestTitle.trim()) return;
    try {
      const res = await fetch('/api/live/demand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          title: requestTitle.trim(),
          audio: requestAudio,
        }),
      });
      const data = await res.json();
      if (Array.isArray(data.demands)) {
        setDemands(data.demands);
      }
      setRequestTitle('');
      setSubmittedNotice(true);
      setTimeout(() => setSubmittedNotice(false), 3000);
    } catch {
      // ignore
    }
  };

  const handleVote = async (id: string) => {
    if (votedIds.includes(id)) return;
    setVotedIds((prev) => [...prev, id]);
    try {
      const res = await fetch('/api/live/demand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'vote', id }),
      });
      const data = await res.json();
      if (Array.isArray(data.demands)) {
        setDemands(data.demands);
      }
    } catch {
      // ignore
    }
  };

  const activeUrl =
    activeChannel.streamEmbedUrl ||
    (demoStreamActive ? SAMPLE_DEMO_VIDEO_URL : '');
  const isLocked = activeChannel.subscriberOnly && !hasPass;

  const toggleTheatreFullscreen = () => {
    const el = document.getElementById('anitale-cinema-theatre');
    if (el) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        el.requestFullscreen().catch(() => {});
      }
    }
  };

  return (
    <div className="space-y-8 relative">
      {/* Cinema Lights-Off Dimmer Backdrop */}
      {theatreLightsOff && (
        <div
          onClick={() => setTheatreLightsOff(false)}
          className="fixed inset-0 z-40 bg-black/90 backdrop-blur-sm transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      {/* Channel Selector Pills + Theatre Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 relative z-50">
        <div className="flex flex-wrap gap-2">
          {channels.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => {
                setActiveChannelId(ch.id);
                setPreviewMode('AUTO');
              }}
              className={cn(
                'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all',
                activeChannel.id === ch.id
                  ? 'bg-primary text-primary-foreground border-primary shadow-md'
                  : 'bg-card text-card-foreground border-border hover:bg-accent'
              )}
            >
              <span
                className={cn(
                  'w-2 h-2 rounded-full',
                  ch.isLive ? 'bg-red-500 animate-pulse' : 'bg-amber-400'
                )}
              />
              {ch.name}
              {ch.subscriberOnly && <Crown className="w-3.5 h-3.5 text-amber-400" />}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-border bg-card p-1 text-[11px] font-semibold">
            {(['AUTO', 'BREAK', 'ENDED'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setPreviewMode(mode)}
                className={cn(
                  'px-2.5 py-1 rounded-lg transition-all',
                  previewMode === mode
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {mode === 'AUTO' ? 'Live Timer' : mode === 'BREAK' ? 'Break Screen' : 'The End'}
              </button>
            ))}
          </div>

          <Button
            type="button"
            variant={demoStreamActive ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              setPreviewMode('AUTO');
              setDemoStreamActive((v) => !v);
            }}
            className="gap-1.5 rounded-xl text-xs font-bold"
          >
            <Play className="w-3.5 h-3.5" />
            {demoStreamActive ? 'Stop Demo' : 'Test Cinema'}
          </Button>

          <Button
            type="button"
            variant={theatreLightsOff ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTheatreLightsOff((v) => !v)}
            className="gap-1.5 rounded-xl text-xs font-bold"
          >
            <Moon className="w-3.5 h-3.5" />
            {theatreLightsOff ? 'Lights On' : 'Lights Off'}
          </Button>

          <Button
            type="button"
            variant={hasPass ? 'default' : 'outline'}
            size="sm"
            onClick={() => setHasPass((v) => !v)}
            className="gap-1.5 rounded-xl text-xs font-bold"
          >
            <Crown className="w-3.5 h-3.5 text-amber-400" />
            {hasPass ? 'Pass Unlocked' : 'Demo Pass'}
          </Button>
          <Link href="/premium">
            <Button size="sm" className="gap-1.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-black">
              Get Live Pass
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Live Cinema Banner & Timed Broadcast Stage */}
      <div
        id="anitale-cinema-theatre"
        className={cn(
          'rounded-3xl overflow-hidden border bg-zinc-950 transition-all duration-500 relative z-50',
          theatreLightsOff
            ? 'border-red-500/40 shadow-[0_0_100px_rgba(239,68,68,0.22)] ring-1 ring-white/15'
            : 'border-border shadow-2xl'
        )}
      >
        <div className="relative aspect-video w-full flex items-center justify-center overflow-hidden">
          {isLocked ? (
            <>
              {activeChannel.bannerImage && (
                <img
                  src={activeChannel.bannerImage}
                  alt={activeChannel.nowPlaying}
                  className="absolute inset-0 w-full h-full object-cover opacity-35"
                />
              )}
              <div className="absolute inset-0 bg-black/70" />
              <div className="relative z-20 p-6 sm:p-8 text-center max-w-lg space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center mx-auto">
                  <Lock className="w-7 h-7 text-amber-400" />
                </div>
                <h2 className="text-2xl font-extrabold text-white">Subscriber Cinema Hall</h2>
                <p className="text-sm text-zinc-200">
                  Unlock ad-free live streams with Anitale Pass (₹49/mo).
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Link href="/premium">
                    <Button className="gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold px-6">
                      <Crown className="w-4 h-4" />
                      Get Live Pass
                    </Button>
                  </Link>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setHasPass(true)}
                    className="rounded-xl border-white/25 bg-black/60 text-white hover:bg-white/10"
                  >
                    Demo Unlock
                  </Button>
                </div>
              </div>
            </>
          ) : broadcastState.phase === 'ENDED' ? (
            /* THE END Screen (Auto-stopped after scheduled duration) */
            <div className="relative z-20 w-full h-full flex flex-col items-center justify-center text-center p-8 bg-gradient-to-b from-zinc-900 via-black to-zinc-950 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center">
                <Flag className="w-7 h-7 text-white" />
              </div>
              <div className="text-xs font-bold uppercase tracking-[0.3em] text-zinc-400">
                Broadcast Complete
              </div>
              <h2 className="text-4xl sm:text-5xl font-extrabold tracking-widest text-white">
                THE END
              </h2>
              <p className="text-sm text-zinc-300 max-w-md">
                {activeChannel.nowPlaying} has finished its scheduled live broadcast. Vote below or submit a new movie request for the next slot!
              </p>
            </div>
          ) : broadcastState.phase === 'BREAK' ? (
            /* INTERVAL BREAK Screen (Auto-paused during scheduled break + Direct Sponsor Slot) */
            <div className="relative z-20 w-full h-full flex flex-col items-center justify-center text-center p-6 sm:p-10 bg-gradient-to-br from-indigo-950 via-zinc-950 to-black space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/20 border border-amber-400/35 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                <Coffee className="w-4 h-4" />
                Intermission Break • Resuming in {broadcastState.countdownLabel || '05m : 00s'}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                Short Break — Stream Resumes Automatically
              </h2>
              {/* Direct Sponsor / Brand Partner Slot (No AdSense Required) */}
              {!hasPass && (
                <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-white/5 backdrop-blur-md p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                      Direct Sponsor / Affiliate Slot
                    </div>
                    <div className="text-sm font-bold text-white">
                      Unlock International OTT &amp; Zero-Buffer Streaming
                    </div>
                  </div>
                  <a
                    href="https://www.amazon.in/amazonprime"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shrink-0"
                  >
                    Explore Offer <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          ) : activeUrl && broadcastState.phase === 'LIVE' ? (
            /* LIVE STREAM PLAYER (Automatically stops on BREAK / ENDED even with Host PC OFF) */
            <LiveVideoPlayer
              url={activeUrl}
              title={activeChannel.nowPlaying || activeChannel.name}
              playbackOffsetSeconds={broadcastState.playbackOffsetSeconds}
            />
          ) : (
            /* Clean Widescreen Cinema Banner (with clear 1-tap Demo Video start when no Admin URL is published yet) */
            <>
              {activeChannel.bannerImage ? (
                <img
                  src={activeChannel.bannerImage}
                  alt={activeChannel.nowPlaying}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-zinc-900 to-black flex items-center justify-center">
                  <Film className="w-16 h-16 text-zinc-700" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/25 pointer-events-none" />
              <div className="absolute top-4 left-4 z-20 inline-flex items-center gap-2 rounded-full bg-black/75 backdrop-blur-md border border-white/15 px-3 py-1 text-xs font-bold text-white">
                <span
                  className={cn(
                    'w-2 h-2 rounded-full',
                    broadcastState.phase === 'LIVE' ? 'bg-red-500 animate-pulse' : 'bg-amber-400'
                  )}
                />
                {broadcastState.phase === 'LIVE'
                  ? activeChannel.streamEmbedUrl
                    ? 'LIVE'
                    : 'SCHEDULED • NO VIDEO URL YET'
                  : 'UPCOMING'}
              </div>
              {broadcastState.phase === 'LIVE' && !activeChannel.streamEmbedUrl && (
                <div className="relative z-20 flex flex-col items-center gap-3 p-4 text-center">
                  <Button
                    type="button"
                    size="lg"
                    onClick={() => {
                      setPreviewMode('AUTO');
                      setDemoStreamActive(true);
                    }}
                    className="gap-2 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-bold shadow-2xl px-6"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Play Demo Cinema Stream
                  </Button>
                  <span className="text-[11px] font-medium text-zinc-200 bg-black/70 px-3 py-1 rounded-full backdrop-blur-md">
                    Admin can publish a real .mp4 / .m3u8 / YouTube URL at /admin/live
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Clean Day, Date & Time Strip Below Banner */}
        <div className="px-5 sm:px-6 py-4 bg-card border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 text-sm sm:text-base font-bold text-foreground">
            <Radio className="w-4 h-4 text-red-500 shrink-0" />
            <span>{activeChannel.scheduleNote}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            {broadcastState.countdownLabel && broadcastState.phase === 'UPCOMING' && (
              <span className="inline-flex items-center gap-1.5 font-mono font-bold text-amber-500 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-lg">
                <Clock className="w-3.5 h-3.5" />
                Starts in {broadcastState.countdownLabel}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-emerald-500 font-semibold">
              <Volume2 className="w-4 h-4" />
              {activeChannel.audio} • {activeChannel.quality}
            </span>
            <button
              type="button"
              onClick={toggleTheatreFullscreen}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border bg-background hover:bg-accent text-foreground font-semibold transition-colors"
              title="Fullscreen Cinema"
            >
              <Maximize className="w-3.5 h-3.5" />
              Fullscreen
            </button>
          </div>
        </div>
      </div>

      {/* Demand a Movie / Series for Live Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <form
          onSubmit={handleSubmitDemand}
          className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 space-y-4 shadow-sm"
        >
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-foreground">
              Demand Next Live Movie / Anime
            </h3>
            <p className="text-xs text-muted-foreground">
              Tell us what you want streamed live next and choose your language. Most-voted titles get scheduled first!
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground">Title Name</label>
            <input
              type="text"
              required
              value={requestTitle}
              onChange={(e) => setRequestTitle(e.target.value)}
              placeholder="e.g. Pushpa 2, Jujutsu Kaisen, Interstellar..."
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground">Preferred Audio</label>
            <div className="grid grid-cols-2 gap-2">
              {AUDIO_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setRequestAudio(opt)}
                  className={cn(
                    'px-3 py-2 rounded-xl text-xs font-semibold border text-left transition-all',
                    requestAudio === opt
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-foreground border-border hover:bg-accent'
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" className="w-full gap-2 rounded-xl font-bold">
            <Send className="w-4 h-4" />
            Submit Live Demand
          </Button>

          {submittedNotice && (
            <div className="flex items-center gap-2 text-xs text-emerald-500 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Added to the Live Stream Demand Queue!
            </div>
          )}
        </form>

        {/* Live Demand Queue */}
        <div className="lg:col-span-3 rounded-2xl border border-border bg-card p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-foreground">Viewer Demand Queue</h3>
              <p className="text-xs text-muted-foreground">
                Upvote the movie or anime you want to watch live tonight
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-primary/10 text-primary">
              {demands.length} Requests
            </span>
          </div>

          <div className="space-y-2.5">
            {demands.map((reqItem, idx) => {
              const hasVoted = votedIds.includes(reqItem.id);
              return (
                <div
                  key={reqItem.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/70 p-3.5"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-muted-foreground">#{idx + 1}</span>
                      <span className="font-bold text-sm text-foreground truncate">
                        {reqItem.title}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="px-2 py-0.5 rounded-full bg-accent text-accent-foreground font-semibold">
                        {reqItem.audio}
                      </span>
                      <span>•</span>
                      <span>{reqItem.status}</span>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant={hasVoted ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleVote(reqItem.id)}
                    className="gap-1.5 rounded-xl shrink-0"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span className="font-bold">{reqItem.votes}</span>
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
