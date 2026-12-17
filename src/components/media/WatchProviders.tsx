"use client";

import React, { useMemo, useState } from 'react';
import { ProviderAvailabilityData } from '@/providers/types';
import { Calendar, ExternalLink, ShieldCheck, Tv } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WatchProvidersProps {
  providers?: ProviderAvailabilityData[];
  watchLinks?: Record<string, string>;
  title: string;
  isUnreleased?: boolean;
  releaseDate?: Date | string;
}

export function WatchProviders({
  providers = [],
  watchLinks = {},
  title,
  isUnreleased = false,
  releaseDate,
}: WatchProvidersProps) {
  const hasIndia = providers.some((p) => p.region === 'IN');
  const [region, setRegion] = useState<'IN' | 'US'>(hasIndia ? 'IN' : 'US');

  const regionalProviders = useMemo(
    () => providers.filter((p) => p.region === region),
    [providers, region]
  );

  const streamProviders = regionalProviders.filter((p) => p.type === 'STREAM' || p.type === 'FREE');
  const rentBuyProviders = regionalProviders.filter((p) => p.type === 'RENT' || p.type === 'BUY');

  const tmdbWatchUrl =
    watchLinks[region] ||
    `https://www.themoviedb.org/search?query=${encodeURIComponent(title)}`;

  const getProviderHref = (providerName: string) => {
    const lower = providerName.toLowerCase();
    if (lower.includes('amazon')) {
      return region === 'IN'
        ? `https://www.amazon.in/s?k=${encodeURIComponent(title)}&i=instant-video`
        : `https://www.amazon.com/s?k=${encodeURIComponent(title)}&i=instant-video`;
    }
    return tmdbWatchUrl;
  };

  const renderGroup = (label: string, list: ProviderAvailabilityData[], badgeTone: string) => {
    if (list.length === 0) return null;
    return (
      <div className="space-y-2.5">
        <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          {label}
        </div>
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 sm:gap-3">
          {list.map((p, i) => (
            <a
              key={`${p.region}-${p.providerExternalId}-${p.type}-${i}`}
              href={getProviderHref(p.providerName)}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between sm:justify-start gap-2.5 rounded-xl border border-border bg-background/80 hover:bg-accent hover:border-primary/50 pr-3 p-1.5 transition-all"
              title={`Check ${title} on ${p.providerName} (${region})`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {p.logoPath ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w92${p.logoPath}`}
                    alt={p.providerName}
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg object-cover ring-1 ring-border shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-muted flex items-center justify-center text-[10px] font-bold shrink-0">
                    OTT
                  </div>
                )}
                <div className="text-left min-w-0">
                  <div className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                    {p.providerName}
                  </div>
                  <span className={cn('text-[10px] font-bold uppercase tracking-wider', badgeTone)}>
                    {p.type}
                  </span>
                </div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary ml-1 shrink-0" />
            </a>
          ))}
        </div>
      </div>
    );
  };

  const formattedRelease = releaseDate
    ? new Date(releaseDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  return (
    <div
      id="where-to-watch-section"
      className="w-full bg-card rounded-2xl border border-border overflow-hidden shadow-sm p-4 sm:p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-500 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-foreground leading-tight">
              Where to Watch (Verified OTT)
            </h3>
            <p className="text-xs text-muted-foreground">
              Official streaming, free ad-supported &amp; rental availability
            </p>
          </div>
        </div>

        {/* Region Switcher */}
        <div className="inline-flex rounded-xl bg-muted p-1 border border-border self-start">
          <button
            type="button"
            onClick={() => setRegion('IN')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-bold transition-all',
              region === 'IN'
                ? 'bg-primary text-primary-foreground shadow'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            🇮🇳 India
          </button>
          <button
            type="button"
            onClick={() => setRegion('US')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-bold transition-all',
              region === 'US'
                ? 'bg-primary text-primary-foreground shadow'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            🇺🇸 US / Global
          </button>
        </div>
      </div>

      {regionalProviders.length > 0 ? (
        <div className="space-y-4">
          {renderGroup('Included with Subscription / Free', streamProviders, 'text-emerald-500')}
          {renderGroup('Rent or Buy Digital', rentBuyProviders, 'text-amber-500')}
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-background/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-foreground flex items-center gap-2">
              {isUnreleased ? (
                <Calendar className="w-4 h-4 text-primary shrink-0" />
              ) : (
                <Tv className="w-4 h-4 text-muted-foreground shrink-0" />
              )}
              {isUnreleased
                ? `Not Released Yet${formattedRelease ? ` — Scheduled ${formattedRelease}` : ''}`
                : `Not currently listed on ${region === 'IN' ? 'Indian' : 'US'} OTT platforms`}
            </div>
            <p className="text-xs text-muted-foreground">
              {isUnreleased
                ? 'OTT streaming platforms will be listed here automatically once digital or theatrical release goes live.'
                : 'Switch region above to check international streaming or view JustWatch availability updates.'}
            </p>
          </div>
          <a
            href={tmdbWatchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline shrink-0"
          >
            View on TMDB <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-[11px] text-muted-foreground border-t border-border/60">
        <span>Streaming availability powered by TMDB &amp; JustWatch</span>
        <a
          href={tmdbWatchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-primary transition-colors inline-flex items-center gap-1 font-medium"
        >
          Full {region} Watch Page <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}
