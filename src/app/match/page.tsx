import { Metadata } from 'next';
import { MatchTonightClient } from '@/components/match/MatchTonightClient';
import { Flame, Users } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Match Tonight — Mood & Friend Movie Picker',
  description:
    'Pick movies, series, or anime by mood and language, swipe your favorites, and share a challenge link with friends to find an instant mutual match.',
};

export default async function MatchPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; mood?: string; lang?: string; picks?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const friendPicks = sp.picks
    ? sp.picks
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  const parsedPage = Number.parseInt(sp.page || '', 10);
  const initialPage = !Number.isNaN(parsedPage) && parsedPage >= 1 && parsedPage <= 20 ? parsedPage : undefined;

  return (
    <div className="container max-w-5xl mx-auto px-4 py-10 space-y-8">
      <div className="rounded-3xl border border-border bg-card p-7 sm:p-10 space-y-3 shadow-sm">
        <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/15 border border-pink-500/30 px-3 py-1 text-xs font-bold uppercase tracking-wider text-pink-500">
          <Users className="w-3.5 h-3.5" />
          Solo or Duo Mode
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
          Match Tonight
          <Flame className="w-7 h-7 text-pink-500" />
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
          Stop spending 30 minutes scrolling OTT apps. Pick your mood and language, swipe through curated titles, and send a challenge link to your friend or partner to see what you both want to watch.
        </p>
      </div>

      <MatchTonightClient
        initialType={sp.type || 'MOVIE'}
        initialMood={sp.mood || 'all'}
        initialLang={sp.lang || 'all'}
        initialPage={initialPage}
        friendPicks={friendPicks}
      />
    </div>
  );
}
