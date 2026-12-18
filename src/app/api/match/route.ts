import { NextRequest, NextResponse } from 'next/server';
import { MediaType } from '@prisma/client';
import { TMDBAdapter } from '@/providers/tmdb/adapter';

const tmdb = new TMDBAdapter(process.env.TMDB_API_KEY || 'dummy_key');

const MOOD_GENRE_MAP: Record<string, { movie: string; tv: string }> = {
  all: { movie: '', tv: '' },
  action: { movie: '28,12', tv: '10759' },
  thriller: { movie: '53,9648', tv: '9648,80' },
  scifi: { movie: '878,14', tv: '10765' },
  comedy: { movie: '35', tv: '35' },
  drama: { movie: '18,10749', tv: '18' },
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const typeParam = (searchParams.get('type') || 'MOVIE').toUpperCase();
  const mood = searchParams.get('mood') || 'all';
  const lang = searchParams.get('lang') || 'all';
  const pageParam = Number.parseInt(searchParams.get('page') || '', 10);
  const excludeParam = searchParams.get('exclude') || '';
  const excludeSet = new Set(
    excludeParam
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );

  // Rotate default page daily so repeat visitors never see the exact same deck every day
  const dayIndex = Math.floor(Date.now() / 86400000);
  const page = !Number.isNaN(pageParam) && pageParam >= 1 && pageParam <= 20
    ? pageParam
    : ((dayIndex % 4) + 1);

  const mediaType: MediaType =
    typeParam === 'ANIME'
      ? MediaType.ANIME
      : typeParam === 'SERIES'
        ? MediaType.SERIES
        : MediaType.MOVIE;

  const genreConfig = MOOD_GENRE_MAP[mood] || MOOD_GENRE_MAP.all;
  const genre = mediaType === MediaType.MOVIE ? genreConfig.movie : genreConfig.tv;
  const minVotes = lang === 'hi' ? 15 : 80;

  try {
    const sortBy = page % 2 === 0 ? 'vote_count.desc' : 'popularity.desc';
    const primaryResults = await tmdb.getDiscover(mediaType, {
      genre: genre || undefined,
      sort_by: sortBy,
      original_language: lang !== 'all' && mediaType !== MediaType.ANIME ? lang : undefined,
      page,
      vote_count_gte: minVotes,
      vote_average_gte: 5.8,
    });

    // If strict quality filter returns fewer than 12 on niche filter+page, backfill from page 1
    let combined = primaryResults.filter((item) => !excludeSet.has(item.externalId));
    if (combined.length < 12) {
      const fallbackResults = await tmdb.getDiscover(mediaType, {
        genre: genre || undefined,
        sort_by: 'popularity.desc',
        original_language: lang !== 'all' && mediaType !== MediaType.ANIME ? lang : undefined,
        page: 1,
        vote_count_gte: lang === 'hi' ? 5 : 25,
      });
      const existingIds = new Set(combined.map((i) => i.externalId));
      for (const item of fallbackResults) {
        if (!existingIds.has(item.externalId) && !excludeSet.has(item.externalId)) {
          combined.push(item);
          existingIds.add(item.externalId);
        }
      }
      if (combined.length < 6) {
        combined = fallbackResults;
      }
    }

    const deck = combined.slice(0, 12).map((item) => ({
      externalId: item.externalId,
      type: item.type,
      title: item.title,
      posterPath: item.posterPath || null,
      year: item.releaseDate ? new Date(item.releaseDate).getFullYear() : null,
    }));

    return NextResponse.json({ items: deck, page });
  } catch (error) {
    console.error('Match API error:', error);
    return NextResponse.json({ items: [], page }, { status: 200 });
  }
}
