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

  const mediaType: MediaType =
    typeParam === 'ANIME'
      ? MediaType.ANIME
      : typeParam === 'SERIES'
        ? MediaType.SERIES
        : MediaType.MOVIE;

  const genreConfig = MOOD_GENRE_MAP[mood] || MOOD_GENRE_MAP.all;
  const genre = mediaType === MediaType.MOVIE ? genreConfig.movie : genreConfig.tv;

  try {
    const results = await tmdb.getDiscover(mediaType, {
      genre: genre || undefined,
      sort_by: 'popularity.desc',
      original_language: lang !== 'all' && mediaType !== MediaType.ANIME ? lang : undefined,
    });

    const deck = results.slice(0, 12).map((item) => ({
      externalId: item.externalId,
      type: item.type,
      title: item.title,
      posterPath: item.posterPath || null,
      year: item.releaseDate ? new Date(item.releaseDate).getFullYear() : null,
    }));

    return NextResponse.json({ items: deck });
  } catch (error) {
    console.error('Match API error:', error);
    return NextResponse.json({ items: [] }, { status: 200 });
  }
}
