"use client";

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Clock,
  Search,
  ArrowRight,
  Compass,
  ListChecks,
  ChevronDown,
  ChevronUp,
  Film,
  Tv,
  Loader2,
  X,
} from 'lucide-react';
import { EDITORIAL_GUIDES, GuideCategory } from '@/data/guides';
import { cn } from '@/lib/utils';

const CATEGORIES: Array<'All' | GuideCategory> = [
  'All',
  'Watch Order',
  'Hindi OTT Guide',
  'Manga Continuation',
  'Ending Explained',
];

interface LiveTitleHit {
  id: string;
  title: string;
  type: 'MOVIE' | 'SERIES' | 'ANIME';
  year: number | null;
  poster: string | null;
  rating?: number;
}

export function GuidesClient() {
  const [activeCategory, setActiveCategory] = useState<'All' | GuideCategory>('All');
  const [query, setQuery] = useState('');
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);
  const [liveHits, setLiveHits] = useState<LiveTitleHit[]>([]);
  const [liveLoading, setLiveLoading] = useState(false);

  const filteredGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EDITORIAL_GUIDES.filter((g) => {
      const catMatch = activeCategory === 'All' || g.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.subtitle.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.keywords.some((k) => k.toLowerCase().includes(q)) ||
        (g.relatedMediaTitle?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [activeCategory, query]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLiveLoading(true);
      try {
        const res = await fetch(
          `/api/search/suggestions?q=${encodeURIComponent(trimmed)}&type=ALL`,
          { signal: controller.signal }
        );
        const data = await res.json();
        if (Array.isArray(data.results)) {
          setLiveHits(data.results.slice(0, 8));
        } else {
          setLiveHits([]);
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setLiveHits([]);
        }
      } finally {
        setLiveLoading(false);
      }
    }, 260);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const visibleLiveHits = query.trim().length >= 2 ? liveHits : [];
  const isFetchingLive = query.trim().length >= 2 && liveLoading;

  const buildMediaRoute = (hit: LiveTitleHit) => {
    const slug = hit.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (hit.type === 'MOVIE') return `/movie/${slug}-${hit.id}`;
    if (hit.type === 'SERIES') return `/show/${slug}-${hit.id}`;
    return `/anime/${slug}-${hit.id}`;
  };

  return (
    <div className="space-y-8">
      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center bg-card border border-border rounded-2xl p-4 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={cn(
                'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all border',
                activeCategory === category
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                  : 'bg-background text-foreground hover:bg-accent border-border'
              )}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-88">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search DC, Naruto, Batman, Bleach, Hindi..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/60"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-accent"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Editorial Guides Grid */}
      {filteredGuides.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredGuides.map((guide) => {
            const isExpanded = expandedSlug === guide.slug;
            return (
              <div
                key={guide.slug}
                className="group flex flex-col rounded-2xl overflow-hidden border border-border bg-card hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 shadow-sm hover:shadow-xl"
              >
                <Link href={`/guides/${guide.slug}`} className="relative h-52 w-full overflow-hidden bg-zinc-950 block">
                  <img
                    src={guide.coverImage}
                    alt={guide.title}
                    className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-primary text-primary-foreground shadow">
                      {guide.category}
                    </span>
                    {guide.checklist && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 backdrop-blur-md">
                        <ListChecks className="w-3 h-3" />
                        Tracker
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 flex items-center gap-3 text-xs text-zinc-200">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-primary" />
                      {guide.readTime}
                    </span>
                    <span>•</span>
                    <span>{guide.updatedAt}</span>
                  </div>
                </Link>

                <div className="p-5 flex flex-col flex-1 space-y-3">
                  <Link href={`/guides/${guide.slug}`}>
                    <h2 className="text-lg font-bold text-foreground leading-snug group-hover:text-primary transition-colors line-clamp-2">
                      {guide.title}
                    </h2>
                  </Link>

                  <p className={cn('text-sm text-muted-foreground leading-relaxed', !isExpanded && 'line-clamp-3')}>
                    {isExpanded ? guide.summary : guide.subtitle}
                  </p>

                  {isExpanded && (
                    <div className="rounded-xl border border-border/80 bg-background/60 p-3 space-y-2 text-xs animate-fade-in-up">
                      <div className="grid grid-cols-2 gap-2">
                        {guide.quickVerdict.slice(0, 4).map((qv) => (
                          <div key={qv.label} className="space-y-0.5">
                            <span className="block text-[10px] uppercase text-muted-foreground font-semibold">
                              {qv.label}
                            </span>
                            <span className="font-bold text-foreground line-clamp-1">
                              {qv.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-2 mt-auto flex items-center justify-between gap-2 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setExpandedSlug(isExpanded ? null : guide.slug)}
                      className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
                    >
                      {isExpanded ? (
                        <>
                          Show Less <ChevronUp className="w-3.5 h-3.5" />
                        </>
                      ) : (
                        <>
                          Read More <ChevronDown className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>

                    <Link
                      href={`/guides/${guide.slug}`}
                      className="inline-flex items-center gap-1.5 text-primary hover:underline"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Full Guide
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Live TMDB Title & Franchise Watch-Guide Results (whenever user types 2+ chars) */}
      {query.trim().length >= 2 && (
        <section className="space-y-4 pt-2 animate-fade-in-up">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-foreground flex items-center gap-2">
                <Film className="w-5 h-5 text-primary" />
                Live Title &amp; OTT Guides for &ldquo;{query.trim()}&rdquo;
              </h2>
              <p className="text-xs text-muted-foreground">
                Instant streaming availability, cast ratings &amp; episode guides powered by TMDB.
              </p>
            </div>
            {isFetchingLive && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Fetching live guides...
              </span>
            )}
          </div>

          {visibleLiveHits.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {visibleLiveHits.map((hit) => (
                <Link
                  key={`${hit.type}-${hit.id}`}
                  href={buildMediaRoute(hit)}
                  className="group flex gap-3.5 rounded-2xl border border-border bg-card hover:border-primary/50 hover:-translate-y-0.5 p-3 transition-all shadow-xs hover:shadow-md"
                >
                  <div className="w-16 aspect-[2/3] rounded-xl overflow-hidden bg-muted shrink-0">
                    {hit.poster ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w200${hit.poster}`}
                        alt={hit.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-muted-foreground">
                        No Poster
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 flex flex-col justify-between py-0.5">
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-primary">
                        {hit.type === 'MOVIE' ? <Film className="w-3 h-3" /> : <Tv className="w-3 h-3" />}
                        {hit.type} {hit.year ? `• ${hit.year}` : ''}
                      </span>
                      <h3 className="font-bold text-sm text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                        {hit.title}
                      </h3>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground pt-1">
                      <span>{hit.rating ? `★ ${hit.rating.toFixed(1)}` : 'OTT & Cast Guide'}</span>
                      <span className="text-primary inline-flex items-center gap-0.5">
                        Open Guide <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            !isFetchingLive &&
            filteredGuides.length === 0 && (
              <div className="rounded-2xl border border-border bg-card p-10 text-center space-y-3">
                <Compass className="w-8 h-8 text-primary mx-auto" />
                <h3 className="text-lg font-bold text-foreground">
                  No direct match for &ldquo;{query}&rdquo;
                </h3>
                <p className="text-sm text-muted-foreground">
                  Try another franchise or request &ldquo;{query}&rdquo; for an upcoming guide &amp; live broadcast!
                </p>
                <Link
                  href={`/live?request=${encodeURIComponent(query)}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
                >
                  Request &ldquo;{query}&rdquo; on Live
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )
          )}
        </section>
      )}
    </div>
  );
}
