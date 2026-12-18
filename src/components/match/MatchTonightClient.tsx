"use client";

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Check,
  Heart,
  Loader2,
  RotateCcw,
  Share2,
  Compass,
  Tv,
  Users,
  X,
  Shuffle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface MatchItem {
  externalId: string;
  type: 'MOVIE' | 'SERIES' | 'ANIME';
  title: string;
  posterPath: string | null;
  year: number | null;
}

interface MatchTonightClientProps {
  initialType?: string;
  initialMood?: string;
  initialLang?: string;
  initialPage?: number;
  friendPicks?: string[];
}

const TYPES = [
  { id: 'MOVIE', label: 'Movies' },
  { id: 'SERIES', label: 'Web Series' },
  { id: 'ANIME', label: 'Anime' },
];

const MOODS = [
  { id: 'all', label: 'Anything Good' },
  { id: 'action', label: 'Hype & Action' },
  { id: 'thriller', label: 'Dark & Mystery' },
  { id: 'scifi', label: 'Mind-Bending Sci-Fi' },
  { id: 'comedy', label: 'Light & Comedy' },
  { id: 'drama', label: 'Deep & Emotional' },
];

const LANGUAGES = [
  { id: 'all', label: 'All Languages' },
  { id: 'hi', label: 'Hindi Original' },
  { id: 'en', label: 'English' },
  { id: 'ko', label: 'Korean' },
  { id: 'ja', label: 'Japanese' },
];

function buildMediaHref(item: MatchItem) {
  const slug = item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const prefix = item.type === 'MOVIE' ? 'movie' : item.type === 'SERIES' ? 'show' : 'anime';
  return `/${prefix}/${slug}-${item.externalId}`;
}

export function MatchTonightClient({
  initialType = 'MOVIE',
  initialMood = 'all',
  initialLang = 'all',
  initialPage,
  friendPicks = [],
}: MatchTonightClientProps) {
  const [mediaType, setMediaType] = useState(initialType);
  const [mood, setMood] = useState(initialMood);
  const [lang, setLang] = useState(initialLang);
  const [deckPage, setDeckPage] = useState<number | undefined>(initialPage);
  const [resolvedPage, setResolvedPage] = useState<number>(initialPage || 1);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [items, setItems] = useState<MatchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const isDuoChallenge = friendPicks.length > 0;

  useEffect(() => {
    let active = true;
    async function loadDeck() {
      setLoading(true);
      setIndex(0);
      setLikedIds([]);
      try {
        const params = new URLSearchParams({
          type: mediaType,
          mood,
          lang,
        });
        if (deckPage) params.set('page', String(deckPage));
        if (!isDuoChallenge && seenIds.length > 0) {
          params.set('exclude', seenIds.slice(-36).join(','));
        }
        const res = await fetch(`/api/match?${params.toString()}`);
        const data = await res.json();
        if (active) {
          setItems(Array.isArray(data.items) ? data.items : []);
          if (typeof data.page === 'number') setResolvedPage(data.page);
        }
      } catch {
        if (active) setItems([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDeck();
    return () => {
      active = false;
    };
  }, [mediaType, mood, lang, deckPage, isDuoChallenge, seenIds]);

  const currentItem = items[index];
  const isFinished = !loading && items.length > 0 && index >= items.length;

  const likedItems = useMemo(
    () => items.filter((item) => likedIds.includes(item.externalId)),
    [items, likedIds]
  );

  const mutualMatches = useMemo(() => {
    if (!isDuoChallenge) return [];
    return likedItems.filter((item) => friendPicks.includes(item.externalId));
  }, [isDuoChallenge, likedItems, friendPicks]);

  const handleDecision = (like: boolean) => {
    if (!currentItem) return;
    if (like) {
      setLikedIds((prev) =>
        prev.includes(currentItem.externalId) ? prev : [...prev, currentItem.externalId]
      );
    }
    setIndex((prev) => prev + 1);
  };

  const handleShuffleDeck = () => {
    const currentBatchIds = items.map((i) => i.externalId);
    setSeenIds((prev) => Array.from(new Set([...prev, ...currentBatchIds])).slice(-48));
    setDeckPage((prev) => ((prev ?? resolvedPage) % 6) + 1);
  };

  const handleCopyShareLink = async () => {
    const params = new URLSearchParams({
      type: mediaType,
      mood,
      lang,
      page: String(resolvedPage),
      picks: likedIds.join(','),
    });
    const shareUrl = `${window.location.origin}/match?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // fallback prompt
      window.prompt('Copy this Match Tonight link and send it to your friend:', shareUrl);
    }
  };

  return (
    <div className="space-y-8">
      {isDuoChallenge && (
        <div className="rounded-2xl border border-pink-500/30 bg-pink-500/10 p-4 flex items-center gap-3 text-sm text-pink-200">
          <Users className="w-5 h-5 text-pink-400 shrink-0" />
          <span>
            <strong>Duo Challenge Active!</strong> Your friend already picked{' '}
            {friendPicks.length} title{friendPicks.length > 1 ? 's' : ''}. Swipe through the same deck below to reveal your mutual matches!
          </span>
        </div>
      )}

      {/* Preference Controls */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              1. Category
            </label>
            <div className="flex flex-wrap gap-2">
              {TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  disabled={isDuoChallenge}
                  onClick={() => setMediaType(t.id)}
                  className={cn(
                    'px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border',
                    mediaType === t.id
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-foreground border-border hover:bg-accent',
                    isDuoChallenge && 'opacity-60 cursor-not-allowed'
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              2. Tonight&apos;s Mood
            </label>
            <div className="flex flex-wrap gap-1.5">
              {MOODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  disabled={isDuoChallenge}
                  onClick={() => setMood(m.id)}
                  className={cn(
                    'px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all border',
                    mood === m.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-background text-foreground border-border hover:bg-accent',
                    isDuoChallenge && 'opacity-60 cursor-not-allowed'
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              3. Language Filter
            </label>
            <div className="flex flex-wrap gap-1.5">
              {LANGUAGES.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  disabled={isDuoChallenge || mediaType === 'ANIME'}
                  onClick={() => setLang(l.id)}
                  className={cn(
                    'px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all border',
                    lang === l.id
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-background text-foreground border-border hover:bg-accent',
                    (isDuoChallenge || mediaType === 'ANIME') && 'opacity-50 cursor-not-allowed'
                  )}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Swipe Card Stage */}
      {loading ? (
        <div className="h-[440px] rounded-3xl border border-border bg-card flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground">Building your tonight deck...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card p-12 text-center space-y-3">
          <Compass className="w-8 h-8 text-primary mx-auto" />
          <p className="text-foreground font-semibold">No titles found for that exact combination.</p>
          <Button
            variant="outline"
            onClick={() => {
              setMood('all');
              setLang('all');
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : !isFinished && currentItem ? (
        <div className="max-w-md mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
            <span>
              Card {index + 1} of {items.length} • Deck #{resolvedPage}
            </span>
            <div className="flex items-center gap-3">
              <span>{likedIds.length} Shortlisted</span>
              {!isDuoChallenge && (
                <button
                  type="button"
                  onClick={handleShuffleDeck}
                  className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-bold text-primary hover:border-primary/50 transition-colors"
                >
                  <Shuffle className="w-3 h-3" />
                  New Deck
                </button>
              )}
            </div>
          </div>

          <div
            key={currentItem.externalId}
            className="relative rounded-3xl overflow-hidden border border-border bg-zinc-950 shadow-2xl animate-scale-in"
          >
            <div className="aspect-[2/3] max-h-[460px] w-full relative bg-zinc-900">
              {currentItem.posterPath ? (
                <img
                  src={`https://image.tmdb.org/t/p/w500${currentItem.posterPath}`}
                  alt={currentItem.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  No Poster
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 space-y-1.5">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary text-primary-foreground">
                  {currentItem.type} {currentItem.year ? `• ${currentItem.year}` : ''}
                </span>
                <h2 className="text-2xl font-extrabold text-white leading-tight">
                  {currentItem.title}
                </h2>
              </div>
            </div>

            <div className="p-4 flex items-center justify-between gap-4 bg-zinc-950 border-t border-white/10">
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => handleDecision(false)}
                className="flex-1 h-12 rounded-2xl border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 gap-2 font-bold"
              >
                <X className="w-5 h-5" />
                Skip
              </Button>
              <Button
                type="button"
                size="lg"
                onClick={() => handleDecision(true)}
                className="flex-1 h-12 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white gap-2 font-bold shadow-lg shadow-emerald-900/30"
              >
                <Heart className="w-5 h-5 fill-current" />
                Watch This
              </Button>
            </div>
          </div>
        </div>
      ) : (
        /* Results Screen */
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-foreground">
                {isDuoChallenge
                  ? mutualMatches.length > 0
                    ? `🎉 You & Your Friend Matched on ${mutualMatches.length} Title${mutualMatches.length > 1 ? 's' : ''}!`
                    : 'No Exact Overlap This Round — Try Another Mood!'
                  : `Your Tonight Shortlist (${likedItems.length})`}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {isDuoChallenge
                  ? 'Pick any mutual match below to check OTT availability, ratings & trailers.'
                  : 'Send your challenge link on WhatsApp to see what your friend or partner picks from the exact same list!'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {!isDuoChallenge && likedIds.length > 0 && (
                <Button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="gap-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-semibold"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                  {copied ? 'Link Copied!' : 'Challenge Friend on WhatsApp'}
                </Button>
              )}
              {!isDuoChallenge && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleShuffleDeck}
                  className="gap-2 rounded-xl border-primary/40 text-primary hover:bg-primary/10"
                >
                  <Shuffle className="w-4 h-4" />
                  Load Fresh Deck
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIndex(0);
                  setLikedIds([]);
                }}
                className="gap-2 rounded-xl"
              >
                <RotateCcw className="w-4 h-4" />
                Swipe Same Deck
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {(isDuoChallenge ? mutualMatches : likedItems).map((item) => (
              <Link
                key={item.externalId}
                href={buildMediaHref(item)}
                className="group rounded-2xl overflow-hidden border border-border bg-background hover:border-primary/50 transition-all shadow-xs"
              >
                <div className="aspect-[2/3] w-full bg-muted overflow-hidden">
                  {item.posterPath && (
                    <img
                      src={`https://image.tmdb.org/t/p/w342${item.posterPath}`}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                </div>
                <div className="p-3 space-y-1">
                  <div className="font-bold text-sm text-foreground line-clamp-1 group-hover:text-primary">
                    {item.title}
                  </div>
                  <div className="text-xs text-primary inline-flex items-center gap-1">
                    <Tv className="w-3 h-3" />
                    Check OTT & Cast
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
