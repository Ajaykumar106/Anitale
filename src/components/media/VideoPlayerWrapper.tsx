"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Play,
  Maximize,
  ShieldCheck,
  Tv,
  BookOpen,
  CheckCircle2,
  SkipForward,
  Film,
  Volume2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface VideoPlayerProps {
  tmdbId: string;
  mediaId?: string;
  type: 'MOVIE' | 'SERIES' | 'ANIME';
  title?: string;
  backdropPath?: string | null;
  trailerUrl?: string;
  season?: number;
  episode?: number;
  episodeTitle?: string;
  episodeOverview?: string;
  episodeStillPath?: string | null;
  episodeRuntime?: number | null;
  guideSlug?: string;
  onNextEpisode?: () => void;
}

export function VideoPlayerWrapper({
  tmdbId,
  mediaId,
  type,
  title,
  backdropPath,
  trailerUrl,
  season,
  episode,
  episodeTitle,
  episodeOverview,
  episodeStillPath,
  episodeRuntime,
  guideSlug,
  onNextEpisode,
}: VideoPlayerProps) {
  const [playTrailer, setPlayTrailer] = useState(false);
  const [watchedKey, setWatchedKey] = useState<string | null>(null);

  const mediaType = type === 'SERIES' || type === 'ANIME' ? 'tv' : 'movie';
  const currentEpisodeKey = `${tmdbId}-${season ?? 'm'}-${episode ?? '0'}`;
  const markedWatched = watchedKey === currentEpisodeKey;

  const handleMarkWatched = () => {
    setWatchedKey(currentEpisodeKey);
    if (mediaId && mediaId !== 'temp-id') {
      fetch('/api/user/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mediaId,
          seasonNumber: season,
          episodeNumber: episode,
        }),
      }).catch(() => {});
    }
  };

  const heroImagePath = episodeStillPath || backdropPath;
  const heroImageUrl = heroImagePath
    ? `https://image.tmdb.org/t/p/w1280${heroImagePath}`
    : null;

  const trailerEmbedUrl = trailerUrl
    ? `${trailerUrl}${trailerUrl.includes('?') ? '&' : '?'}autoplay=1&rel=0`
    : null;

  const scrollToAvailability = () => {
    const el = document.getElementById('where-to-watch-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="flex flex-col gap-3 animate-in fade-in zoom-in-95 duration-500">
      <div
        id="anitale-video-container"
        className="relative w-full aspect-video bg-zinc-950 rounded-2xl overflow-hidden shadow-2xl border border-white/10 group"
      >
        {playTrailer && trailerEmbedUrl ? (
          <iframe
            src={trailerEmbedUrl}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={`${title || 'Media'} Official Trailer`}
          />
        ) : (
          <>
            {heroImageUrl ? (
              <img
                src={heroImageUrl}
                alt={episodeTitle || title || 'Media preview'}
                className="w-full h-full object-cover opacity-55 transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-zinc-900 via-zinc-950 to-indigo-950/40" />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/25" />

            {/* Top Status Bar */}
            <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 z-20">
              <div className="inline-flex items-center gap-2 rounded-full bg-black/70 backdrop-blur-md border border-white/10 px-3 py-1 text-xs font-medium text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Ad-Free Official Preview & Legal Tracker</span>
              </div>
              {mediaType === 'tv' && season && episode && (
                <div className="inline-flex items-center gap-2 rounded-full bg-primary/90 px-3 py-1 text-xs font-bold text-primary-foreground shadow-lg">
                  S{season} • E{episode}
                  {episodeRuntime ? ` • ${episodeRuntime}m` : ''}
                </div>
              )}
            </div>

            {/* Center Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 z-20">
              {trailerEmbedUrl ? (
                <button
                  type="button"
                  onClick={() => setPlayTrailer(true)}
                  className="group/play flex flex-col items-center gap-3 focus:outline-none"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary/90 hover:bg-primary text-primary-foreground flex items-center justify-center shadow-[0_0_40px_rgba(var(--primary),0.45)] transition-all duration-300 group-hover/play:scale-110">
                    <Play className="w-8 h-8 sm:w-9 sm:h-9 fill-current ml-1" />
                  </div>
                  <span className="text-sm sm:text-base font-bold text-white tracking-wide drop-shadow">
                    Watch Official Trailer
                  </span>
                </button>
              ) : (
                <div className="flex flex-col items-center gap-2 max-w-lg">
                  <Film className="w-10 h-10 text-primary mb-1" />
                  <h3 className="text-lg sm:text-2xl font-bold text-white">
                    {episodeTitle || title || 'Discovery Preview'}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-300">
                    Official trailer is not yet indexed for this title. Check legal OTT platforms & ratings below.
                  </p>
                </div>
              )}

              {/* Episode Spotlight Description */}
              {episodeTitle && (
                <div className="mt-4 max-w-2xl hidden sm:block bg-black/60 backdrop-blur-md border border-white/10 rounded-xl px-4 py-2.5">
                  <p className="text-sm font-semibold text-white">
                    Episode {episode}: {episodeTitle}
                  </p>
                  {episodeOverview && (
                    <p className="text-xs text-zinc-300 line-clamp-2 mt-1">
                      {episodeOverview}
                    </p>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Clean Action Bar Below Stage */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-2 py-1">
        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={scrollToAvailability}
            className="gap-2 rounded-lg font-semibold"
          >
            <Tv className="w-4 h-4" />
            Where to Watch Legally
          </Button>

          {trailerEmbedUrl && playTrailer && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPlayTrailer(false)}
              className="rounded-lg border-white/10 bg-zinc-900/80"
            >
              Show Backdrop
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleMarkWatched}
            className={cn(
              'gap-2 rounded-lg border-white/10',
              markedWatched
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                : 'bg-zinc-900/80 text-zinc-200 hover:text-white'
            )}
          >
            <CheckCircle2 className="w-4 h-4" />
            {markedWatched
              ? mediaType === 'tv' && episode
                ? `S${season}E${episode} Tracked`
                : 'Marked as Watched'
              : mediaType === 'tv' && episode
                ? `Mark E${episode} Watched`
                : 'Mark Watched'}
          </Button>

          {mediaType === 'tv' && onNextEpisode && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onNextEpisode}
              className="gap-1.5 text-zinc-300 hover:text-white"
            >
              <SkipForward className="w-4 h-4" />
              Next Episode
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <div className="hidden lg:flex items-center gap-1.5 text-xs text-zinc-400 mr-2">
            <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Zero Popups • Verified OTT Links</span>
          </div>

          {guideSlug && (
            <Link href={`/guides/${guideSlug}`}>
              <Button
                variant="outline"
                size="sm"
                className="gap-2 rounded-lg border-indigo-500/30 bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20"
              >
                <BookOpen className="w-4 h-4" />
                Watch Order & Guide
              </Button>
            </Link>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              const el = document.getElementById('anitale-video-container');
              if (el) {
                if (document.fullscreenElement) {
                  document.exitFullscreen();
                } else {
                  el.requestFullscreen().catch(() => {});
                }
              }
            }}
            className="bg-zinc-900 border-zinc-800 text-muted-foreground hover:text-white h-9 px-3 rounded-lg flex-none"
            title="Toggle Fullscreen"
          >
            <Maximize className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
