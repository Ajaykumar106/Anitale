import { prisma } from '@/lib/prisma';
import { MediaType } from '@prisma/client';
import { TMDBAdapter } from '@/providers/tmdb/adapter';
import { importMedia } from './import';
import { CACHE_TTL, withCache } from '@/lib/cache';
import { cache } from 'react';

const tmdb = new TMDBAdapter(process.env.TMDB_API_KEY || 'dummy_key');

// Cache duration 24 hours
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const DB_TIMEOUT_MS = 650;
const DB_COOLDOWN_MS = 120 * 1000;

let dbBackoffUntil = 0;

function isDbInBackoff() {
  return Date.now() < dbBackoffUntil;
}

function tripDbBackoff() {
  dbBackoffUntil = Date.now() + DB_COOLDOWN_MS;
}

async function queryLocalMediaFast(externalId: string, type: MediaType) {
  if (isDbInBackoff()) return null;

  try {
    const queryPromise = prisma.media.findUnique({
      where: { externalId_type: { externalId, type } },
      include: {
        genres: { include: { genre: true } },
        alternativeTitles: true,
        cast: { include: { person: true } },
        crew: { include: { person: true } },
        seasons: { include: { episodes: true } },
        availability: { include: { provider: true } },
      },
    });

    const timeoutPromise = new Promise<null>((_, reject) =>
      setTimeout(() => reject(new Error('DB lookup timeout')), DB_TIMEOUT_MS)
    );

    return await Promise.race([queryPromise, timeoutPromise]);
  } catch (dbError) {
    tripDbBackoff();
    console.warn('Database fast-fallback triggered (cooldown 2m):', dbError instanceof Error ? dbError.message : dbError);
    return null;
  }
}

export const getMediaDetails = cache(async (externalId: string, type: MediaType) => {
  const fetchProvider = async () => tmdb.getMediaDetails(externalId, type);
  const cachedProvider = withCache(fetchProvider, ['media-details-v2', type, externalId], CACHE_TTL.METADATA);

  // Run fast DB lookup and cached TMDB lookup in parallel when DB is healthy
  const [localMedia, providerData] = await Promise.all([
    queryLocalMediaFast(externalId, type),
    cachedProvider().catch(() => null),
  ]);

  if (localMedia) {
    const isSeriesMissingSeasons = (type === 'SERIES' || type === 'ANIME') && (localMedia.seasons?.length || 0) === 0;
    const ageMs = Date.now() - localMedia.updatedAt.getTime();
    if (ageMs < CACHE_TTL_MS && !isSeriesMissingSeasons) {
      return {
        ...localMedia,
        voteAverage: providerData?.voteAverage ?? localMedia.voteAverage ?? 0,
        voteCount: providerData?.voteCount ?? localMedia.voteCount ?? 0,
        popularity: providerData?.popularity ?? 0,
        originalLanguage: providerData?.originalLanguage,
        tagline: providerData?.tagline,
        trailerUrl: providerData?.trailerUrl,
        watchLinks: providerData?.watchLinks,
        availability:
          providerData?.availability && providerData.availability.length > 0
            ? providerData.availability
            : localMedia.availability,
        credits: {
          cast: (localMedia.cast || []).map((c: any) => ({
            id: c.person?.externalId,
            name: c.person?.name,
            character: c.character,
            order: c.order,
            profilePath: c.person?.profilePath,
          })),
          crew: (localMedia.crew || []).map((c: any) => ({
            id: c.person?.externalId,
            name: c.person?.name,
            job: c.job,
            department: c.department,
            profilePath: c.person?.profilePath,
          })),
        },
      };
    }
  }

  if (!providerData) {
    if (localMedia) return localMedia;
    throw new Error('Media not found');
  }

  // Only sync to DB in the background if DB is currently healthy
  if (!isDbInBackoff()) {
    importMedia(providerData)
      .then(async (importedMedia) => {
        if (importedMedia && providerData.voteAverage) {
          await prisma.media.update({
            where: { id: importedMedia.id },
            data: {
              voteAverage: providerData.voteAverage,
              voteCount: providerData.voteCount || 0,
            },
          });
        }
      })
      .catch(() => tripDbBackoff());
  }

  return {
    id: localMedia?.id || 'temp-id',
    externalId: providerData.externalId,
    type: providerData.type,
    title: providerData.title,
    originalTitle: providerData.originalTitle || null,
    originalLanguage: providerData.originalLanguage || null,
    tagline: providerData.tagline || null,
    overview: providerData.overview || null,
    posterPath: providerData.posterPath || null,
    backdropPath: providerData.backdropPath || null,
    releaseDate: providerData.releaseDate || null,
    status: providerData.status || null,
    runtime: providerData.runtime || null,
    genres: providerData.genres?.map((g) => ({ genre: { name: (g as any)?.name || g } })) || [],
    alternativeTitles: [],
    cast: [],
    crew: [],
    seasons: providerData.seasons || [],
    availability: providerData.availability || [],
    watchLinks: providerData.watchLinks || {},
    trailerUrl: providerData.trailerUrl || undefined,
    credits: providerData.credits || { cast: [], crew: [] },
    voteAverage: providerData.voteAverage || 0,
    voteCount: providerData.voteCount || 0,
    popularity: providerData.popularity || 0,
    budget: providerData.budget || 0,
    revenue: providerData.revenue || 0,
  } as any;
});

export const getMediaAvailability = cache(async (externalId: string, type: MediaType, region: string = 'ALL') => {
  const fetcher = async () => {
    if (region === 'ALL') {
      const [inProviders, usProviders] = await Promise.all([
        tmdb.getAvailability(externalId, type, 'IN'),
        tmdb.getAvailability(externalId, type, 'US'),
      ]);
      return [...inProviders, ...usProviders];
    }
    return tmdb.getAvailability(externalId, type, region);
  };
  return withCache(fetcher, ['media-availability', type, externalId, region], CACHE_TTL.AVAILABILITY)();
});

export const getMediaTrailer = cache(async (externalId: string, type: MediaType) => {
  try {
    const endpoint = type === 'MOVIE' ? `/movie/${externalId}` : `/tv/${externalId}`;
    const response = await fetch(
      `https://api.themoviedb.org/3${endpoint}?api_key=${process.env.TMDB_API_KEY || 'dummy_key'}&append_to_response=videos`,
      { next: { revalidate: 86400 } }
    );
    if (!response.ok) return null;
    const data = await response.json();
    if (data.videos && data.videos.results) {
      const trailer =
        data.videos.results.find((v: any) => v.type === 'Trailer' && v.site === 'YouTube') ||
        data.videos.results.find((v: any) => v.site === 'YouTube');
      if (trailer) {
        return `https://www.youtube.com/embed/${trailer.key}`;
      }
    }
    return null;
  } catch {
    return null;
  }
});

export const getSimilarMedia = cache(async (externalId: string, type: MediaType) => {
  const fetcher = async () => tmdb.getSimilar(externalId, type);
  return withCache(fetcher, ['media-similar-v2', type, externalId], CACHE_TTL.RECOMMENDATIONS)();
});
