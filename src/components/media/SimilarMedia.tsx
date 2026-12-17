import { MediaType } from '@prisma/client';
import { getSimilarMedia } from '@/services/media/details';
import { getDiscoverMedia } from '@/services/media/trending';
import { MediaRow } from './MediaRow';
import { MediaCard } from './MediaCard';
import { SectionHeader } from './SectionHeader';

const GENRE_ID_MAP: Record<string, { movie: string; tv: string }> = {
  action: { movie: '28', tv: '10759' },
  adventure: { movie: '12', tv: '10759' },
  'science fiction': { movie: '878', tv: '10765' },
  fantasy: { movie: '14', tv: '10765' },
  animation: { movie: '16', tv: '16' },
  drama: { movie: '18', tv: '18' },
  thriller: { movie: '53', tv: '9648' },
  comedy: { movie: '35', tv: '35' },
  crime: { movie: '80', tv: '80' },
  horror: { movie: '27', tv: '9648' },
  romance: { movie: '10749', tv: '18' },
};

export async function SimilarMedia({
  externalId,
  type,
  title,
  genres = [],
}: {
  externalId: string;
  type: MediaType;
  title?: string;
  genres?: string[];
}) {
  const browseRoute = type === MediaType.MOVIE ? '/movie' : type === MediaType.SERIES ? '/show' : '/anime';
  const primaryGenre = genres[0];
  const genrePair = primaryGenre ? GENRE_ID_MAP[primaryGenre.toLowerCase()] : undefined;
  const genreId = genrePair ? (type === MediaType.MOVIE ? genrePair.movie : genrePair.tv) : undefined;

  const [similarRaw, genreMatchesRaw] = await Promise.all([
    getSimilarMedia(externalId, type),
    genreId ? getDiscoverMedia(type, { genre: genreId, sort_by: 'popularity.desc' }) : Promise.resolve([]),
  ]);

  const similar = (similarRaw || []).filter((m) => m.externalId !== externalId);
  const genreMatches = (genreMatchesRaw || []).filter(
    (m) => m.externalId !== externalId && !similar.some((s) => s.externalId === m.externalId)
  );

  const primaryList = similar.length > 0 ? similar : genreMatches;
  const secondaryList = similar.length > 0 ? genreMatches : [];

  return (
    <div className="space-y-8">
      {primaryList.length > 0 && (
        <section className="space-y-3">
          <SectionHeader
            title={title ? `Because You Clicked "${title}"` : 'Similar & Recommended'}
            href={browseRoute}
            linkText="View All"
            className="px-0 md:px-0 lg:px-0"
          />
          <MediaRow noPadding>
            {primaryList.map((media) => (
              <div
                key={`similar-${media.externalId}`}
                className="w-[135px] sm:w-[160px] md:w-[180px] lg:w-[195px] flex-none"
              >
                <MediaCard
                  id={media.externalId}
                  title={media.title}
                  type={media.type}
                  posterPath={media.posterPath}
                  year={media.releaseDate ? new Date(media.releaseDate).getFullYear() : undefined}
                />
              </div>
            ))}
          </MediaRow>
        </section>
      )}

      {secondaryList.length > 0 && primaryGenre && (
        <section className="space-y-3">
          <SectionHeader
            title={`More ${primaryGenre} ${type === MediaType.MOVIE ? 'Movies' : type === MediaType.SERIES ? 'Series' : 'Anime'}`}
            href={genreId ? `${browseRoute}?genre=${genreId}` : browseRoute}
            linkText="View All"
            className="px-0 md:px-0 lg:px-0"
          />
          <MediaRow noPadding>
            {secondaryList.map((media) => (
              <div
                key={`genre-${media.externalId}`}
                className="w-[135px] sm:w-[160px] md:w-[180px] lg:w-[195px] flex-none"
              >
                <MediaCard
                  id={media.externalId}
                  title={media.title}
                  type={media.type}
                  posterPath={media.posterPath}
                  year={media.releaseDate ? new Date(media.releaseDate).getFullYear() : undefined}
                />
              </div>
            ))}
          </MediaRow>
        </section>
      )}
    </div>
  );
}
