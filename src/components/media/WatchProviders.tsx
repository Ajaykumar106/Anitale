"use client";

import React, { useMemo, useState } from 'react';
import { ProviderAvailabilityData } from '@/providers/types';
import { ExternalLink, Globe2, ShieldCheck, Shield, Tv } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WatchProvidersProps {
  providers?: ProviderAvailabilityData[];
  watchLinks?: Record<string, string>;
  title: string;
}

export function WatchProviders({ providers = [], watchLinks = {}, title }: WatchProvidersProps) {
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
        <div className="flex flex-wrap gap-3">
          {list.map((p, i) => (
            <a
              key={`${p.region}-${p.providerExternalId}-${p.type}-${i}`}
              href={getProviderHref(p.providerName)}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2.5 rounded-xl border border-border bg-background/80 hover:bg-accent hover:border-primary/50 pr-3 p-1.5 transition-all"
              title={`Check ${title} on ${p.providerName} (${region})`}
            >
              {p.logoPath ? (
                <img
                  src={`https://image.tmdb.org/t/p/w92${p.logoPath}`}
                  alt={p.providerName}
                  className="w-10 h-10 rounded-lg object-cover ring-1 ring-border"
                />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-[10px] font-bold">
                  OTT
                </div>
              )}
              <div className="text-left">
                <div className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                  {p.providerName}
                </div>
                <span className={cn('text-[10px] font-bold uppercase tracking-wider', badgeTone)}>
                  {p.type}
                </span>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary ml-1" />
            </a>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div
      id="where-to-watch-section"
      className="w-full bg-card rounded-2xl border border-border overflow-hidden flex flex-col lg:flex-row shadow-sm"
    >
      {/* Left: Regional Legal Streaming Availability */}
      <div className="p-6 lg:w-2/3 border-b lg:border-b-0 lg:border-r border-border space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-500">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground leading-tight">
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
                <Tv className="w-4 h-4 text-muted-foreground" />
                Not currently listed on {region === 'IN' ? 'Indian' : 'US'} OTT platforms
              </div>
              <p className="text-xs text-muted-foreground">
                Switch region above to check international streaming or view JustWatch catalog history.
              </p>
            </div>
            <a
              href={tmdbWatchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline shrink-0"
            >
              Check JustWatch <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        <div className="flex items-center justify-between pt-1 text-[11px] text-muted-foreground">
          <span>Streaming availability data powered by TMDB &amp; JustWatch</span>
          <a
            href={tmdbWatchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors inline-flex items-center gap-1"
          >
            Full {region} Watch Page <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Right: Geo-locked Travel & Access Helper */}
      <div className="p-6 lg:w-1/3 flex flex-col justify-between gap-4 bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 text-white">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-300">
            <Globe2 className="w-4 h-4" />
            Traveling or Geo-Blocked?
          </div>
          <h4 className="text-base font-bold text-white leading-snug">
            Access your home OTT library securely abroad
          </h4>
          <p className="text-xs text-zinc-300 leading-relaxed">
            If {title} streams on Netflix US, Crunchyroll, or JioHotstar in another region, a trusted VPN lets you connect safely while protecting your privacy.
          </p>
        </div>

        <div className="space-y-2">
          <a
            href="https://www.expressvpn.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-xl text-xs sm:text-sm font-bold transition-all h-10 px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-500 w-full shadow-lg shadow-indigo-950/50"
          >
            <Shield className="w-4 h-4 mr-2" />
            Explore Fast Streaming VPNs
            <ExternalLink className="w-3.5 h-3.5 ml-2" />
          </a>
          <p className="text-[10px] text-center text-zinc-400">
            Affiliate-ready slot • 100% Legal Privacy Tool
          </p>
        </div>
      </div>
    </div>
  );
}
