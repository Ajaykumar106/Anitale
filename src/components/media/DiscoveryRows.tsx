import { MediaType } from '@prisma/client';
import { getTrendingMedia, getDiscoverMedia } from '@/services/media/trending';
import { MediaRow } from './MediaRow';
import { MediaCard } from './MediaCard';
import { SectionHeader } from './SectionHeader';

export async function DiscoveryRows({ type }: { type: MediaType }) {
  const browseRoute = type === MediaType.MOVIE ? '/movie' : type === MediaType.SERIES ? '/show' : '/anime';

  const [trending, topRated, upcomingOrAiring, hindiPopular] = await Promise.all([
    getTrendingMedia(type),
    getDiscoverMedia(type, { top_rated: true }),
    type === MediaType.MOVIE
      ? getDiscoverMedia(type, { upcoming: true })
      : getDiscoverMedia(type, { on_the_air: true }),
    type !== MediaType.ANIME
      ? getDiscoverMedia(type, { original_language: 'hi', sort_by: 'popularity.desc' })
      : getTrendingMedia(MediaType.ANIME),
  ]);

  if (
    (!trending || trending.length === 0) &&
    (!topRated || topRated.length === 0) &&
    (!upcomingOrAiring || upcomingOrAiring.length === 0)
  ) {
    return null;
  }

  const renderRow = (title: string, data: any[], href: string) => {
    if (!data || data.length === 0) return null;
    return (
      <section className="space-y-3">
        <SectionHeader
          title={title}
          href={href}
          linkText="View All"
          className="px-0 md:px-0 lg:px-0"
        />
        <MediaRow noPadding>
          {data.map((media) => (
            <div
              key={`${title}-${media.externalId}`}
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
    );
  };

  return (
    <div className="space-y-8 pt-4 border-t border-border">
      {renderRow(
        type === MediaType.MOVIE ? 'Trending Movies Right Now' : type === MediaType.SERIES ? 'Trending Series' : 'Trending Anime',
        trending,
        browseRoute
      )}
      {renderRow('Top Rated All-Time', topRated, `${browseRoute}?top_rated=true`)}
      {renderRow(
        type === MediaType.MOVIE ? 'Upcoming & Theatre Releases' : 'Currently Airing',
        upcomingOrAiring,
        '/releases'
      )}
      {type !== MediaType.ANIME &&
        renderRow('Popular Hindi Titles', hindiPopular, '/search?q=Hindi')}
    </div>
  );
}
