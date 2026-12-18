'use client';

import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, X, TrendingUp, BookOpen, User, Film, Tv, Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { MediaCard } from '@/components/media/MediaCard';
import { cn } from '@/lib/utils';

interface SearchResultItem {
  id: string;
  title: string;
  type: 'MOVIE' | 'SERIES' | 'ANIME';
  year: number | null;
  poster: string | null;
  rating?: number;
}

interface PersonResult {
  id: string;
  name: string;
  department: string;
  profilePath?: string;
  knownForTitles: string[];
}

interface GuideResult {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  coverImage: string;
}

const QUICK_SEARCHES = [
  'Solo Leveling',
  'Naruto',
  'Dune',
  'Shah Rukh Khan',
  'Christopher Nolan',
  'Jujutsu Kaisen',
  'Pushpa',
  'Hindi',
];

const TYPE_FILTERS = [
  { id: 'ALL', label: 'All Results' },
  { id: 'MOVIE', label: 'Movies' },
  { id: 'SERIES', label: 'Series' },
  { id: 'ANIME', label: 'Anime' },
];

export function ClientSearch({
  trendingData,
  popularQueries = QUICK_SEARCHES,
}: {
  trendingData: any[];
  popularQueries?: string[];
}) {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [activeType, setActiveType] = useState('ALL');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [people, setPeople] = useState<PersonResult[]>([]);
  const [guides, setGuides] = useState<GuideResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const performSearch = async (term: string, typeFilter: string) => {
    const clean = term.trim();
    if (!clean || clean.length < 1) {
      setResults([]);
      setPeople([]);
      setGuides([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(
        `/api/search/suggestions?q=${encodeURIComponent(clean)}&type=${encodeURIComponent(typeFilter)}`
      );
      const data = await res.json();
      setResults(Array.isArray(data.results) ? data.results : []);
      setPeople(Array.isArray(data.people) ? data.people : []);
      setGuides(Array.isArray(data.guides) ? data.guides : []);
    } catch {
      setResults([]);
      setPeople([]);
      setGuides([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!initialQuery) return;
    let active = true;
    fetch(`/api/search/suggestions?q=${encodeURIComponent(initialQuery)}&type=${encodeURIComponent(activeType)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setResults(Array.isArray(data.results) ? data.results : []);
        setPeople(Array.isArray(data.people) ? data.people : []);
        setGuides(Array.isArray(data.guides) ? data.guides : []);
      })
      .catch(() => {
        if (!active) return;
        setResults([]);
        setPeople([]);
        setGuides([]);
      });
    return () => {
      active = false;
    };
  }, [initialQuery, activeType]);

  const triggerSearch = (val: string, typeFilter = activeType) => {
    setQuery(val);
    if (typeof window !== 'undefined') {
      if (val.trim()) {
        window.history.replaceState(null, '', `/search?q=${encodeURIComponent(val)}`);
      } else {
        window.history.replaceState(null, '', `/search`);
      }
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      performSearch(val, typeFilter);
    }, 220);
  };

  const handleTypeChange = (nextType: string) => {
    setActiveType(nextType);
    if (query.trim()) {
      performSearch(query, nextType);
    }
  };

  return (
    <div className="container max-w-7xl mx-auto min-h-screen bg-background text-foreground pb-20 px-4">
      {/* Sticky Search Header */}
      <div className="sticky top-14 z-20 bg-background/95 backdrop-blur-md pt-5 pb-4 border-b border-border space-y-3">
        <div className="relative flex items-center w-full bg-card rounded-2xl overflow-hidden px-4 py-3 border border-border focus-within:ring-2 focus-within:ring-primary transition-all shadow-sm">
          <Search className="h-5 w-5 text-muted-foreground mr-3 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => triggerSearch(e.target.value)}
            placeholder="Search any movie, anime, series, actor, director, or watch guide..."
            className="flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground text-sm sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => triggerSearch('')}
              className="p-1.5 rounded-full hover:bg-accent ml-2 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {TYPE_FILTERS.map((tf) => (
            <button
              key={tf.id}
              type="button"
              onClick={() => handleTypeChange(tf.id)}
              className={cn(
                'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border',
                activeType === tf.id
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-foreground border-border hover:bg-accent'
              )}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      <div className="py-6">
        {!query.trim() ? (
          <div className="space-y-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-lg font-bold text-foreground">
                <TrendingUp className="h-5 w-5 text-primary" />
                <h2>Popular Searches</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {popularQueries.map((pill) => (
                  <button
                    key={pill}
                    type="button"
                    onClick={() => triggerSearch(pill)}
                    className="px-4 py-2 rounded-full bg-card text-sm font-medium text-foreground hover:bg-primary hover:text-primary-foreground transition-colors border border-border shadow-xs"
                  >
                    {pill}
                  </button>
                ))}
              </div>
            </div>

            {trendingData.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <Film className="w-5 h-5 text-primary" />
                  Trending Right Now
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {trendingData.map((item) => (
                    <MediaCard
                      key={`${item.type}-${item.id}`}
                      id={item.id}
                      title={item.title}
                      type={item.type}
                      posterPath={item.posterPath}
                      year={item.year}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Loader2 className="w-9 h-9 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Searching movies, anime, cast &amp; guides...</p>
          </div>
        ) : results.length > 0 || people.length > 0 || guides.length > 0 ? (
          <div className="space-y-10 animate-in fade-in duration-300">
            {/* Matching Editorial Guides */}
            {guides.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" />
                  Matching Watch Orders &amp; Guides ({guides.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {guides.map((g) => (
                    <Link
                      key={g.slug}
                      href={`/guides/${g.slug}`}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card hover:border-primary/50 p-4 transition-all shadow-xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                          {g.category} • {g.readTime}
                        </span>
                        <h3 className="font-bold text-sm text-foreground line-clamp-1">{g.title}</h3>
                      </div>
                      <ArrowRight className="w-4 h-4 text-primary shrink-0" />
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Matching Actors / Directors */}
            {people.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <User className="w-5 h-5 text-primary" />
                  Cast &amp; Creators
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {people.map((p) => (
                    <Link
                      key={p.id}
                      href={`/person/${p.id}`}
                      className="flex items-center gap-3 rounded-2xl border border-border bg-card hover:border-primary/50 hover:-translate-y-0.5 p-3 text-left transition-all shadow-xs"
                    >
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-muted shrink-0">
                        {p.profilePath ? (
                          <img
                            src={`https://image.tmdb.org/t/p/w185${p.profilePath}`}
                            alt={p.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                            Cast
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-sm text-foreground truncate">{p.name}</div>
                        <div className="text-xs text-muted-foreground truncate">
                          {p.department}
                          {p.knownForTitles.length > 0 ? ` • ${p.knownForTitles.slice(0, 2).join(', ')}` : ''}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Matching Movies, Series & Anime */}
            {results.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                    <Tv className="w-5 h-5 text-primary" />
                    Movies, Series &amp; Anime ({results.length})
                  </h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {results.map((result) => (
                    <MediaCard
                      key={`${result.type}-${result.id}`}
                      id={result.id}
                      title={result.title}
                      type={result.type}
                      posterPath={result.poster}
                      year={result.year ?? undefined}
                      rating={result.rating}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          <div className="text-center py-20 space-y-4 rounded-3xl border border-border bg-card p-8">
            <p className="text-lg font-bold text-foreground">
              No exact results for &ldquo;{query}&rdquo;
            </p>
            <p className="text-sm text-muted-foreground">
              Try searching a shorter title, an actor&apos;s name, or request it for our next Live Stream!
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href={`/live?request=${encodeURIComponent(query)}`}
                className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold"
              >
                Request &ldquo;{query}&rdquo; on Anitale Live
              </Link>
              <button
                type="button"
                onClick={() => triggerSearch('')}
                className="px-4 py-2 rounded-xl border border-border text-sm font-semibold"
              >
                Clear Search
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
