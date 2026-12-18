import { ProviderMediaDetails } from '@/providers/types';
import { MediaType } from '@prisma/client';
import { PosterImage } from './PosterImage';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { SectionHeader } from './SectionHeader';
import { WatchlistButton } from './WatchlistButton';
import { FollowReleaseButton } from '@/components/releases/FollowReleaseButton';
import { ReviewForm } from '../community/ReviewForm';
import { MediaReviews } from '../community/MediaReviews';
import { Suspense } from 'react';
import { LiveDiscussion } from './LiveDiscussion';
import {
  Star,
  BookOpen,
  Calendar,
  Clock,
  Globe,
  TrendingUp,
  Users,
  Flame,
  ArrowRight,
  Film,
  Hourglass,
} from 'lucide-react';
import { SimilarMedia } from './SimilarMedia';
import { VideoPlayerWrapper } from './VideoPlayerWrapper';
import { EpisodeSelector } from './EpisodeSelector';
import { DiscoveryRows } from './DiscoveryRows';
import { WatchProviders } from './WatchProviders';
import { findRelatedGuide } from '@/data/guides';

interface MediaDetailProps {
  media: ProviderMediaDetails;
}

const LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  hi: 'Hindi',
  ja: 'Japanese',
  ko: 'Korean',
  es: 'Spanish',
  fr: 'French',
  ta: 'Tamil',
  te: 'Telugu',
  zh: 'Chinese',
};

function formatVoteCount(count?: number) {
  if (!count || count <= 0) return 'No ratings yet';
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K votes`;
  return `${count} votes`;
}

function getReleaseFlags(
  releaseDate: Date | string | undefined,
  status: string | undefined,
  voteAverage: number | undefined,
  voteCount: number | undefined
) {
  const releaseTime = releaseDate ? new Date(releaseDate).getTime() : NaN;
  const currentMs = new Date().getTime();
  const isFutureRelease = !isNaN(releaseTime) && releaseTime > currentMs;
  const isProductionStatus = ['Planned', 'In Production', 'Post Production', 'Rumored'].includes(
    status || ''
  );
  const isUnreleased = isFutureRelease || isProductionStatus;
  const hasRealRatings =
    !isUnreleased && Boolean(voteAverage && voteAverage > 0 && (voteCount ?? 0) >= 5);
  return { isUnreleased, hasRealRatings };
}

export function MediaDetail({ media }: MediaDetailProps) {
  const { isUnreleased, hasRealRatings } = getReleaseFlags(
    media.releaseDate,
    media.status,
    media.voteAverage,
    media.voteCount
  );

  const year = media.releaseDate ? new Date(media.releaseDate).getFullYear() : 'TBA';
  const formattedReleaseDate = media.releaseDate
    ? new Date(media.releaseDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'TBA';

  const relatedGuide = findRelatedGuide(media.title);
  const langCode = media.originalLanguage?.toLowerCase();
  const languageLabel = langCode
    ? LANGUAGE_LABELS[langCode] || langCode.toUpperCase()
    : 'Multilingual';

  const director = media.credits?.crew?.find((c) => c.job === 'Director')?.name;
  const writers = media.credits?.crew
    ?.filter((c) => c.job === 'Writer' || c.job === 'Screenplay' || c.job === 'Executive Producer')
    .slice(0, 3)
    .map((c) => c.name);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': media.type === 'MOVIE' ? 'Movie' : 'TVSeries',
    name: media.title,
    image: media.posterPath ? `https://image.tmdb.org/t/p/w500${media.posterPath}` : undefined,
    datePublished: media.releaseDate ? new Date(media.releaseDate).toISOString() : undefined,
    description: media.overview,
    genre: media.genres?.map((g: any) => (typeof g === 'string' ? g : g.genre?.name)).filter(Boolean),
    ...(hasRealRatings && media.voteAverage
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: media.voteAverage.toFixed(1),
            bestRating: '10',
            ratingCount: media.voteCount || 5,
          },
        }
      : {}),
  };

  const routeType = media.type === 'MOVIE' ? 'movie' : media.type === 'SERIES' ? 'show' : 'anime';
  const normalizedGenres = (media.genres || [])
    .map((g: any) => (typeof g === 'string' ? g : g.genre?.name))
    .filter(Boolean) as string[];

  return (
    <div className="flex flex-col gap-6 sm:gap-8 pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 py-4 sm:py-6 flex flex-col space-y-8 sm:space-y-10">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-muted-foreground flex items-center flex-wrap gap-2">
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href={`/${routeType}`} className="hover:text-foreground transition-colors">
            {media.type === 'MOVIE' ? 'Movies' : media.type === 'SERIES' ? 'Series' : 'Anime'}
          </Link>
          <span>/</span>
          <span className="text-foreground font-medium truncate max-w-[220px] sm:max-w-none" aria-current="page">
            {media.title}
          </span>
        </nav>

        {/* Theme-Aware Hero Summary Banner (Poster Background on Mobile, Split Layout on Desktop) */}
        <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-border bg-card shadow-lg">
          {/* Mobile Poster Background / Desktop Backdrop Background */}
          {(media.posterPath || media.backdropPath) && (
            <>
              {media.posterPath && (
                <img
                  src={`https://image.tmdb.org/t/p/w780${media.posterPath}`}
                  alt=""
                  aria-hidden="true"
                  className="lg:hidden absolute inset-0 w-full h-full object-cover opacity-25 dark:opacity-35 blur-[1px] scale-105"
                />
              )}
              {(media.backdropPath || media.posterPath) && (
                <img
                  src={`https://image.tmdb.org/t/p/w1280${media.backdropPath || media.posterPath}`}
                  alt=""
                  aria-hidden="true"
                  className="hidden lg:block absolute inset-0 w-full h-full object-cover opacity-15 dark:opacity-25 blur-[2px] scale-105"
                />
              )}
            </>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/90 to-background/60 dark:from-zinc-950 dark:via-zinc-950/85 dark:to-zinc-950/55" />

          <div className="relative z-10 p-4 sm:p-7 lg:p-10 flex flex-col lg:flex-row gap-5 sm:gap-8">
            {/* Desktop Left Column: Tall Poster + Quick Actions */}
            <div className="hidden lg:flex w-[240px] shrink-0 flex-col gap-3">
              <PosterImage
                src={media.posterPath}
                alt={media.title}
                priority
                className="w-full rounded-2xl shadow-xl ring-1 ring-border"
              />
              <WatchlistButton externalId={media.externalId} type={media.type as MediaType} />
              {(media as any).id && (media as any).id !== 'temp-id' && (
                <FollowReleaseButton mediaId={(media as any).id} />
              )}
              <Link href="/match">
                <Button
                  variant="outline"
                  className="w-full gap-2 border-pink-500/30 bg-pink-500/10 text-pink-600 dark:text-pink-300 hover:bg-pink-500/20 text-sm"
                >
                  <Flame className="w-4 h-4" />
                  Match With Friends
                </Button>
              </Link>
            </div>

            {/* Title, Compact Mobile Header, Ratings, Metadata & Overview */}
            <div className="flex-1 space-y-4 sm:space-y-6 min-w-0">
              {/* Compact Mobile Row: Mini Poster + Title (keeps mobile height short!) */}
              <div className="flex lg:hidden items-center gap-3.5 text-left">
                <div className="w-[72px] shrink-0">
                  <PosterImage
                    src={media.posterPath}
                    alt={media.title}
                    priority
                    className="w-full rounded-xl shadow-md ring-1 ring-border"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  {media.tagline && (
                    <p className="text-[11px] uppercase tracking-wider font-semibold text-primary line-clamp-1">
                      {media.tagline}
                    </p>
                  )}
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground leading-snug">
                    {media.title}
                  </h1>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span>{year}</span>
                    <span>•</span>
                    <span>{media.runtime ? `${Math.floor(media.runtime / 60)}h ${media.runtime % 60}m` : 'Runtime TBA'}</span>
                    <span>•</span>
                    <span>{languageLabel}</span>
                  </div>
                </div>
              </div>

              {/* Mobile Compact Action Row */}
              <div className="grid grid-cols-2 gap-2 lg:hidden">
                <WatchlistButton externalId={media.externalId} type={media.type as MediaType} />
                <Link href="/match">
                  <Button
                    variant="outline"
                    className="w-full gap-1.5 border-pink-500/30 bg-pink-500/10 text-pink-600 dark:text-pink-300 hover:bg-pink-500/20 text-xs"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    Match Friends
                  </Button>
                </Link>
              </div>

              {/* Desktop Title & Meta */}
              <div className="hidden lg:block space-y-2.5 text-left">
                {media.tagline && (
                  <p className="text-sm uppercase tracking-widest font-semibold text-primary">
                    {media.tagline}
                  </p>
                )}
                <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight text-foreground leading-tight">
                  {media.title}
                </h1>
                {media.originalTitle && media.originalTitle !== media.title && (
                  <p className="text-sm text-muted-foreground">
                    Original Title: {media.originalTitle}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 text-sm text-foreground pt-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted border border-border px-3 py-1 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-primary" />
                    {year}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted border border-border px-3 py-1 font-medium">
                    <Clock className="w-3.5 h-3.5 text-primary" />
                    {media.runtime ? `${Math.floor(media.runtime / 60)}h ${media.runtime % 60}m` : 'Runtime TBA'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted border border-border px-3 py-1 font-medium">
                    <Globe className="w-3.5 h-3.5 text-emerald-500" />
                    {languageLabel}
                  </span>
                  {media.status && (
                    <span className="rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {media.status}
                    </span>
                  )}
                </div>
              </div>

              {/* Genre Badges */}
              {normalizedGenres.length > 0 && (
                <div className="flex flex-wrap justify-start gap-1.5">
                  {normalizedGenres.map((genreName, idx) => (
                    <Badge
                      key={`${genreName}-${idx}`}
                      variant="secondary"
                      className="bg-card/80 border border-border text-foreground text-[11px] sm:text-xs"
                    >
                      {genreName}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Honest Ratings / Release Status Breakdown */}
              {isUnreleased ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                  <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 sm:p-4 flex items-center gap-3">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
                      <Hourglass className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm sm:text-lg font-extrabold text-foreground truncate">
                        Not Released Yet
                      </div>
                      <div className="text-[11px] sm:text-xs text-muted-foreground">
                        Release: {formattedReleaseDate}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-border bg-muted/60 p-3 sm:p-4 flex items-center gap-3">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-card border border-border flex items-center justify-center shrink-0">
                      <Star className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm sm:text-lg font-extrabold text-foreground">
                        Awaiting Premiere
                      </div>
                      <div className="text-[11px] sm:text-xs text-muted-foreground">
                        Ratings open after release
                      </div>
                    </div>
                  </div>

                  <a
                    href={`https://www.themoviedb.org/${media.type === 'MOVIE' ? 'movie' : 'tv'}/${media.externalId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/15 p-3 sm:p-4 flex items-center gap-3 transition-colors"
                  >
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center shrink-0">
                      <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm sm:text-lg font-extrabold text-foreground">
                        {media.popularity ? Math.round(media.popularity).toLocaleString() : media.status || 'Scheduled'}
                      </div>
                      <div className="text-[11px] sm:text-xs text-indigo-600 dark:text-indigo-300 font-medium">
                        Verify on TMDB &rarr;
                      </div>
                    </div>
                  </a>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                  <a
                    href={`https://www.themoviedb.org/${media.type === 'MOVIE' ? 'movie' : 'tv'}/${media.externalId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="col-span-2 sm:col-span-1 rounded-2xl border border-yellow-500/30 bg-yellow-500/10 hover:bg-yellow-500/15 p-3 sm:p-4 flex items-center gap-3 transition-colors"
                  >
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center shrink-0">
                      <Star className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500 fill-yellow-500" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-base sm:text-xl font-extrabold text-foreground">
                        {hasRealRatings && media.voteAverage
                          ? `${media.voteAverage.toFixed(1)} / 10`
                          : 'Not Rated Yet'}
                      </div>
                      <div className="text-[11px] sm:text-xs text-muted-foreground">
                        TMDB • {formatVoteCount(media.voteCount)} ↗
                      </div>
                    </div>
                  </a>

                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3 sm:p-4 flex items-center gap-2.5 sm:gap-3">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-base sm:text-xl font-extrabold text-foreground">
                        {hasRealRatings && media.voteAverage
                          ? `${Math.round(media.voteAverage * 10)}%`
                          : '—'}
                      </div>
                      <div className="text-[11px] sm:text-xs text-muted-foreground truncate">Approval</div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-3 sm:p-4 flex items-center gap-2.5 sm:gap-3">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center shrink-0">
                      <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-base sm:text-xl font-extrabold text-foreground truncate">
                        {media.popularity && media.popularity > 0
                          ? Math.round(media.popularity).toLocaleString()
                          : media.status || 'Released'}
                      </div>
                      <div className="text-[11px] sm:text-xs text-muted-foreground truncate">
                        {media.popularity && media.popularity > 0 ? 'Popularity' : 'Status'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Synopsis & Key Crew */}
              <div className="space-y-3">
                <p className="leading-relaxed text-sm sm:text-base text-muted-foreground max-w-4xl">
                  {media.overview || 'No synopsis available yet.'}
                </p>

                <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm pt-1">
                  {director && (
                    <div>
                      <span className="text-muted-foreground">Director: </span>
                      <Link
                        href={`/search?q=${encodeURIComponent(director)}`}
                        className="font-semibold text-foreground hover:text-primary transition-colors"
                      >
                        {director}
                      </Link>
                    </div>
                  )}
                  {writers && writers.length > 0 && (
                    <div>
                      <span className="text-muted-foreground">Key Crew: </span>
                      <span className="font-medium text-foreground">{writers.join(', ')}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Related Deep Guide Callout */}
              {relatedGuide && (
                <Link
                  href={`/guides/${relatedGuide.slug}`}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-primary/35 bg-primary/10 hover:bg-primary/15 p-4 transition-all"
                >
                  <div className="flex items-start gap-3">
                    <BookOpen className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-primary">
                        Anitale Deep Guide • {relatedGuide.category}
                      </div>
                      <div className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                        {relatedGuide.title}
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-primary shrink-0">
                    Read Guide <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* Where to Watch (Verified OTT — No VPN Ad Banner) */}
        <WatchProviders
          providers={media.availability}
          watchLinks={media.watchLinks}
          title={media.title}
          isUnreleased={isUnreleased}
          releaseDate={media.releaseDate}
        />

        {/* Official Trailer & Episode Guide Stage */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Film className="w-5 h-5 text-primary" />
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">
              {media.type !== 'MOVIE' && media.seasons && media.seasons.length > 0
                ? 'Official Preview & Episode Guide'
                : 'Official Trailer & Preview'}
            </h2>
          </div>

          {media.type !== 'MOVIE' && media.seasons && media.seasons.length > 0 ? (
            <EpisodeSelector
              mediaId={(media as any).id}
              tmdbId={media.externalId}
              type={media.type as 'SERIES' | 'ANIME'}
              title={media.title}
              backdropPath={media.backdropPath}
              trailerUrl={media.trailerUrl}
              guideSlug={relatedGuide?.slug}
              seasons={media.seasons}
            />
          ) : (
            <VideoPlayerWrapper
              mediaId={(media as any).id}
              tmdbId={media.externalId}
              type={media.type as 'MOVIE' | 'SERIES' | 'ANIME'}
              title={media.title}
              backdropPath={media.backdropPath}
              trailerUrl={media.trailerUrl}
              guideSlug={relatedGuide?.slug}
            />
          )}
        </section>

        {/* Full Cast & Characters Carousel */}
        {media.credits && media.credits.cast.length > 0 && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                Top Cast &amp; Characters
              </h2>
              <span className="text-xs text-muted-foreground">
                Tap any actor to view their bio &amp; filmography
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
              {media.credits.cast.slice(0, 12).map((person, idx) => (
                <Link
                  key={`cast-${person.name}-${idx}`}
                  href={person.id ? `/person/${person.id}` : `/search?q=${encodeURIComponent(person.name)}`}
                  className="group rounded-2xl border border-border bg-card hover:border-primary/50 hover:-translate-y-1 overflow-hidden transition-all duration-300 shadow-xs hover:shadow-md"
                >
                  <div className="aspect-[3/4] w-full bg-muted overflow-hidden">
                    {person.profilePath ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w300${person.profilePath}`}
                        alt={person.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                        No Photo
                      </div>
                    )}
                  </div>
                  <div className="p-2.5 sm:p-3 space-y-0.5">
                    <div className="font-bold text-xs sm:text-sm text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                      {person.name}
                    </div>
                    <div className="text-[11px] text-muted-foreground line-clamp-1">
                      {person.character || 'Featured Role'}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Facts & Box Office Card */}
        <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 shadow-xs">
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Release Date</div>
            <div className="text-sm sm:text-base font-bold text-foreground mt-1">
              {formattedReleaseDate}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Original Language</div>
            <div className="text-sm sm:text-base font-bold text-foreground mt-1">{languageLabel}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Budget</div>
            <div className="text-sm sm:text-base font-bold text-foreground mt-1">
              {media.budget && media.budget > 0 ? `$${media.budget.toLocaleString()}` : 'Not Disclosed'}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Box Office</div>
            <div className="text-sm sm:text-base font-bold text-foreground mt-1">
              {media.revenue && media.revenue > 0 ? `$${media.revenue.toLocaleString()}` : 'Not Disclosed'}
            </div>
          </div>
        </section>

        {/* Live Broadcast & Demand Queue */}
        <section>
          <LiveDiscussion mediaTitle={media.title} />
        </section>

        {/* Reviews Section */}
        <section className="space-y-4 sm:space-y-6">
          <SectionHeader title="User Reviews" className="px-0 md:px-0 lg:px-0" />
          {(media as any).id && (media as any).id !== 'temp-id' ? (
            <>
              <ReviewForm mediaId={(media as any).id} type={media.type} />
              <Suspense fallback={<div className="animate-pulse h-32 bg-muted rounded-md" />}>
                <MediaReviews mediaId={(media as any).id} />
              </Suspense>
            </>
          ) : (
            <div className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">
              Sign in or reload after metadata sync to post a community review for {media.title}.
            </div>
          )}
        </section>

        {/* Based on What You Clicked + More Scroll Rows with View All */}
        <Suspense fallback={<div className="animate-pulse h-48 bg-muted rounded-md" />}>
          <SimilarMedia
            externalId={media.externalId}
            type={media.type as MediaType}
            title={media.title}
            genres={normalizedGenres}
          />
        </Suspense>

        <Suspense fallback={<div className="animate-pulse h-48 bg-muted rounded-md" />}>
          <DiscoveryRows type={media.type as MediaType} />
        </Suspense>
      </div>
    </div>
  );
}
