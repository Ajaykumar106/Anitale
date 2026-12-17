import { prisma } from '@/lib/prisma';
import { Media, MediaType } from '@prisma/client';
import { EDITORIAL_GUIDES, EditorialGuide } from '@/data/guides';

export interface SearchQuery {
  q: string;
  genre?: string;
  language?: string;
  year?: string;
  type?: MediaType;
}

export interface RankedSearchResult {
  media: Media;
  score: number;
  voteAverage?: number;
  overview?: string;
}

export interface PersonSearchResult {
  id: string;
  name: string;
  department: string;
  profilePath?: string;
  knownForTitles: string[];
}

export interface ComprehensiveSearchResponse {
  mediaResults: {
    id: string;
    title: string;
    type: MediaType;
    year: number | null;
    poster: string | null;
    rating?: number;
    overview?: string;
  }[];
  peopleResults: PersonSearchResult[];
  guideResults: EditorialGuide[];
}

function buildScore(query: string, title: string, originalTitle?: string | null, releaseDate?: Date | null) {
  const lowerQuery = query.toLowerCase().trim();
  const titleLower = title.toLowerCase();
  const originalLower = originalTitle?.toLowerCase() || '';
  let score = 0;

  if (titleLower === lowerQuery || originalLower === lowerQuery) score += 100;
  else if (titleLower.startsWith(lowerQuery)) score += 80;
  else if (titleLower.includes(lowerQuery) || originalLower.includes(lowerQuery)) score += 50;

  const queryWords = lowerQuery.split(/\s+/).filter(Boolean);
  const titleWords = titleLower.split(/\s+/).filter(Boolean);
  let wordMatches = 0;
  for (const qw of queryWords) {
    if (titleWords.some((tw) => tw.includes(qw) || qw.includes(tw))) {
      wordMatches++;
    }
  }
  score += wordMatches * 12;

  if (releaseDate) {
    const yearsOld = new Date().getFullYear() - releaseDate.getFullYear();
    if (yearsOld <= 2) score += 5;
  }

  return Math.max(score, 10);
}

export class SearchRankingService {
  static rank(query: string, candidates: Media[]): RankedSearchResult[] {
    return candidates
      .map((candidate) => ({
        media: candidate,
        score: buildScore(query, candidate.title, candidate.originalTitle, candidate.releaseDate),
      }))
      .sort((a, b) => b.score - a.score);
  }
}

export class SearchService {
  static async searchComprehensive(q: string, typeFilter?: string): Promise<ComprehensiveSearchResponse> {
    const trimmed = q.trim();
    if (!trimmed) {
      return { mediaResults: [], peopleResults: [], guideResults: [] };
    }

    const lowerQ = trimmed.toLowerCase();
    const guideResults = EDITORIAL_GUIDES.filter(
      (g) =>
        g.title.toLowerCase().includes(lowerQ) ||
        g.subtitle.toLowerCase().includes(lowerQ) ||
        g.keywords.some((k) => k.toLowerCase().includes(lowerQ))
    );

    const apiKey = process.env.TMDB_API_KEY || '';
    const peopleResults: PersonSearchResult[] = [];
    const collected = new Map<
      string,
      {
        id: string;
        title: string;
        type: MediaType;
        year: number | null;
        poster: string | null;
        rating?: number;
        overview?: string;
        score: number;
      }
    >();

    const upsertMedia = (item: any, explicitType?: MediaType, bonusScore = 0) => {
      if (!item || !item.id) return;
      const isTv = explicitType === MediaType.SERIES || explicitType === MediaType.ANIME || item.media_type === 'tv' || (!item.title && !!item.name);
      const isAnime =
        explicitType === MediaType.ANIME ||
        (isTv && Array.isArray(item.genre_ids) && item.genre_ids.includes(16) && item.original_language === 'ja');
      const resolvedType: MediaType = isAnime ? MediaType.ANIME : isTv ? MediaType.SERIES : MediaType.MOVIE;

      if (typeFilter && typeFilter !== 'ALL' && resolvedType !== typeFilter) return;

      const title = item.title || item.name || 'Unknown Title';
      const dateStr = item.release_date || item.first_air_date;
      const dateObj = dateStr ? new Date(dateStr) : null;
      const year = dateObj && !isNaN(dateObj.getTime()) ? dateObj.getFullYear() : null;
      const key = `${resolvedType}-${item.id}`;

      const score =
        buildScore(trimmed, title, item.original_title || item.original_name, dateObj) +
        (item.popularity ? Math.min(item.popularity / 10, 25) : 0) +
        bonusScore;

      const existing = collected.get(key);
      if (!existing || score > existing.score) {
        collected.set(key, {
          id: String(item.id),
          title,
          type: resolvedType,
          year,
          poster: item.poster_path || null,
          rating: typeof item.vote_average === 'number' && item.vote_average > 0 ? item.vote_average : undefined,
          overview: item.overview || undefined,
          score,
        });
      }
    };

    // 1. Live TMDB Multi-Search + Movie/TV fallback in parallel (works even when DB is offline)
    if (apiKey && apiKey !== 'dummy_key') {
      try {
        const [multiRes, movieRes] = await Promise.all([
          fetch(
            `https://api.themoviedb.org/3/search/multi?api_key=${apiKey}&query=${encodeURIComponent(trimmed)}&include_adult=false&page=1`,
            { next: { revalidate: 300 } }
          ),
          fetch(
            `https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=${encodeURIComponent(trimmed)}&include_adult=false&page=1`,
            { next: { revalidate: 300 } }
          ),
        ]);

        if (multiRes.ok) {
          const multiData = await multiRes.json();
          for (const item of multiData.results || []) {
            if (item.media_type === 'person') {
              const knownTitles = (item.known_for || []).map((k: any) => k.title || k.name).filter(Boolean);
              peopleResults.push({
                id: String(item.id),
                name: item.name,
                department: item.known_for_department || 'Acting',
                profilePath: item.profile_path || undefined,
                knownForTitles: knownTitles,
              });
              // Also surface that actor/director's known works in search results!
              for (const kf of item.known_for || []) {
                upsertMedia(kf, undefined, 35);
              }
            } else {
              upsertMedia(item, undefined, 10);
            }
          }
        }

        if (movieRes.ok) {
          const movieData = await movieRes.json();
          for (const m of (movieData.results || []).slice(0, 10)) {
            upsertMedia(m, MediaType.MOVIE);
          }
        }
      } catch (err) {
        console.warn('TMDB comprehensive search failed, falling back to local DB:', err);
      }
    }

    // 2. Supplement safely from local Prisma DB if reachable
    try {
      const localCandidates = await prisma.media.findMany({
        where: {
          OR: [
            { title: { contains: trimmed, mode: 'insensitive' } },
            { originalTitle: { contains: trimmed, mode: 'insensitive' } },
          ],
        },
        take: 12,
      });

      for (const local of localCandidates) {
        if (typeFilter && typeFilter !== 'ALL' && local.type !== typeFilter) continue;
        const key = `${local.type}-${local.externalId}`;
        if (!collected.has(key)) {
          collected.set(key, {
            id: local.externalId,
            title: local.title,
            type: local.type,
            year: local.releaseDate ? new Date(local.releaseDate).getFullYear() : null,
            poster: local.posterPath || null,
            rating: local.voteAverage || undefined,
            overview: local.overview || undefined,
            score: buildScore(trimmed, local.title, local.originalTitle, local.releaseDate),
          });
        }
      }
    } catch {
      // Ignore DB outage gracefully so TMDB + Guides results always work
    }

    const mediaResults = Array.from(collected.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 24)
      .map(({ score: _s, ...rest }) => rest);

    return {
      mediaResults,
      peopleResults: peopleResults.slice(0, 6),
      guideResults,
    };
  }

  static async search(queryParams: SearchQuery): Promise<RankedSearchResult[]> {
    const res = await this.searchComprehensive(queryParams.q, queryParams.type);
    return res.mediaResults.map((item) => ({
      score: 100,
      voteAverage: item.rating,
      overview: item.overview,
      media: {
        id: item.id,
        externalId: item.id,
        type: item.type,
        title: item.title,
        originalTitle: null,
        overview: item.overview || null,
        posterPath: item.poster,
        backdropPath: null,
        releaseDate: item.year ? new Date(`${item.year}-01-01`) : null,
        status: null,
        runtime: null,
        voteAverage: item.rating || null,
        voteCount: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as Media,
    }));
  }
}
