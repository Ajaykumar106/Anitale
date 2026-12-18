import { Metadata } from 'next';
import { Suspense } from 'react';
import { ClientSearch } from '@/components/search/ClientSearch';
import { TMDBAdapter } from '@/providers/tmdb/adapter';
import { getUtcDaySeed } from '@/lib/cache';

export const metadata: Metadata = {
  title: 'Search Movies, Series, Anime, Cast & Watch Guides - Anitale',
  description:
    'Search any movie, web series, anime, actor, director, or watch-order guide instantly on Anitale.',
};

export const revalidate = 3600; // Refresh trending feed hourly

const DAILY_QUERY_POOLS = [
  ['Solo Leveling', 'DC', 'Dune', 'Shah Rukh Khan', 'Christopher Nolan', 'Jujutsu Kaisen', 'Pushpa', 'Batman'],
  ['One Piece', 'Interstellar', 'Attack on Titan', 'Ryan Gosling', 'Mirzapur', 'Inception', 'Demon Slayer', 'Spider-Man'],
  ['Superman', 'Breaking Bad', 'Bleach', 'Prabhas', 'Margot Robbie', 'Naruto', 'Dune Part Two', 'Panchayat'],
  ['Oppenheimer', 'Dragon Ball', 'Stranger Things', 'Keanu Reeves', '3 Idiots', 'Dark', 'The Batman', 'Chainsaw Man'],
];

export default async function SearchPage() {
  const dayIndex = getUtcDaySeed();
  const popularQueries = DAILY_QUERY_POOLS[dayIndex % DAILY_QUERY_POOLS.length];

  let topTrending: any[] = [];
  try {
    const tmdb = new TMDBAdapter(process.env.TMDB_API_KEY || '');
    const [allTrending, movieTrending, animeTrending] = await Promise.all([
      tmdb.getTrending().catch(() => []),
      tmdb.getTrending('MOVIE').catch(() => []),
      tmdb.getTrending('ANIME').catch(() => []),
    ]);

    const merged = [...allTrending, ...movieTrending, ...animeTrending];
    const seen = new Set<string>();
    const unique: any[] = [];
    for (const m of merged) {
      const k = `${m.type}-${m.externalId}`;
      if (!seen.has(k)) {
        seen.add(k);
        unique.push({
          id: m.externalId,
          title: m.title,
          posterPath: m.posterPath,
          type: m.type,
          year: m.releaseDate ? new Date(m.releaseDate).getFullYear() : undefined,
        });
      }
    }

    if (unique.length > 0) {
      const shift = (dayIndex * 3) % unique.length;
      const rotated = [...unique.slice(shift), ...unique.slice(0, shift)];
      topTrending = rotated.slice(0, 12);
    }
  } catch {
    topTrending = [];
  }

  return (
    <Suspense fallback={<div className="container py-12 text-center text-muted-foreground">Loading search...</div>}>
      <ClientSearch trendingData={topTrending} popularQueries={popularQueries} />
    </Suspense>
  );
}
