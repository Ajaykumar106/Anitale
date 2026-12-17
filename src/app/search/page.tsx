import { Metadata } from 'next';
import { Suspense } from 'react';
import { ClientSearch } from '@/components/search/ClientSearch';
import { TMDBAdapter } from '@/providers/tmdb/adapter';

export const metadata: Metadata = {
  title: 'Search Movies, Series, Anime, Cast & Watch Guides - Anitale',
  description:
    'Search any movie, web series, anime, actor, director, or watch-order guide instantly on Anitale.',
};

export default async function SearchPage() {
  let topTrending: any[] = [];
  try {
    const tmdb = new TMDBAdapter(process.env.TMDB_API_KEY || '');
    const trendingData = await tmdb.getTrending();
    topTrending = trendingData.slice(0, 12).map((m) => ({
      id: m.externalId,
      title: m.title,
      posterPath: m.posterPath,
      type: m.type,
      year: m.releaseDate ? new Date(m.releaseDate).getFullYear() : undefined,
    }));
  } catch {
    topTrending = [];
  }

  return (
    <Suspense fallback={<div className="container py-12 text-center text-muted-foreground">Loading search...</div>}>
      <ClientSearch trendingData={topTrending} />
    </Suspense>
  );
}
