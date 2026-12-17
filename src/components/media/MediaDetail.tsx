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
  if (!count || count <= 0) return 'New Release';
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K votes`;
  return `${count} votes`;
}

export function MediaDetail({ media }: MediaDetailProps) {
  const year = media.releaseDate ? new Date(media.releaseDate).getFullYear() : 'TBA';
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
    ...(media.voteAverage && media.voteAverage > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: media.voteAverage.toFixed(1),
            bestRating: '10',
            ratingCount: media.voteCount || 100,
          },
        }
      : {}),
  };

  const routeType = media.type === 'MOVIE' ? 'movie' : media.type === 'SERIES' ? 'show' : 'anime';

  return (
    <div className="flex flex-col gap-8 pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <div className="w-full max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-6 flex flex-col space-y-10">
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
          <span className="text-foreground font-medium truncate" aria-current="page">
            {media.title}
          </span>
        </nav>

        {/* Hero Summary Banner */}
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-950 shadow-2xl">
          {media.backdropPath && (
            <img
              src={`https://image.tmdb.org/t/p/w1280${media.backdropPath}`}
              alt={media.title}
              className="absolute inset-0 w-full h-full object-cover opacity-25 blur-[2px] scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/85 to-zinc-950/60" />

          <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row gap-8">
            {/* Poster + Quick Actions */}
            <div className="w-[180px] sm:w-[220px] lg:w-[250px] shrink-0 mx-auto lg:mx-0 flex flex-col gap-3">
              <PosterImage
                src={media.posterPath}
                alt={media.title}
                priority
                className="w-full rounded-2xl shadow-2xl ring-1 ring-white/15"
              />
              <WatchlistButton externalId={media.externalId} type={media.type as MediaType} />
              {(media as any).id && (media as any).id !== 'temp-id' && (
                <FollowReleaseButton mediaId={(media as any).id} />
              )}
              <Link href="/match">
                <Button
                  variant="outline"
                  className="w-full gap-2 border-pink-500/30 bg-pink-500/10 text-pink-200 hover:bg-pink-500/20"
                >
                  <Flame className="w-4 h-4" />
                  Match With Friends
                </Button>
              </Link>
            </div>

            {/* Title, Ratings, Metadata & Overview */}
            <div className="flex-1 space-y-6">
              <div className="space-y-3">
                {media.tagline && (
                  <p className="text-xs sm:text-sm uppercase tracking-widest font-semibold text-primary">
                    {media.tagline}
                  </p>
                )}
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
                  {media.title}
                </h1>
                {media.originalTitle && media.originalTitle !== media.title && (
                  <p className="text-sm text-zinc-400">Original Title: {media.originalTitle}</p>
                )}

                {/* Meta Pills */}
                <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-zinc-200 pt-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-primary" />
                    {year}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-medium">
                    <Clock className="w-3.5 h-3.5 text-primary" />
                    {media.runtime ? `${Math.floor(media.runtime / 60)}h ${media.runtime % 60}m` : 'Episode runtime varies'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-medium">
                    <Globe className="w-3.5 h-3.5 text-emerald-400" />
                    {languageLabel}
                  </span>
                  {media.status && (
                    <span className="rounded-full border border-white/15 bg-black/40 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-zinc-300">
                      {media.status}
                    </span>
                  )}
                </div>

                {/* Genre Badges */}
                {media.genres && media.genres.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {media.genres.map((g: any, idx: number) => {
                      const genreName = typeof g === 'string' ? g : g.genre?.name;
                      if (!genreName) return null;
                      return (
                        <Badge
                          key={`${genreName}-${idx}`}
                          variant="secondary"
                          className="bg-zinc-900/90 border border-white/10 text-zinc-200"
                        >
                          {genreName}
                        </Badge>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Honest Ratings Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl border border-yellow-500/25 bg-yellow-500/10 p-4 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-yellow-500/20 flex items-center justify-center shrink-0">
                    <Star className="w-6 h-6 text-yellow-400 fill-yellow-400" />
                  </div>
                  <div>
                    <div className="text-xl font-extrabold text-white">
                      {media.voteAverage && media.voteAverage > 0
                        ? `${media.voteAverage.toFixed(1)} / 10`
                        : 'Not Rated'}
                    </div>
                    <div className="text-xs text-yellow-200/80">
                      TMDB Score • {formatVoteCount(media.voteCount)}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
                    <Users className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <div className="text-xl font-extrabold text-white">
                      {media.voteAverage && media.voteAverage > 0
                        ? `${Math.round(media.voteAverage * 10)}%`
                        : '—'}
                    </div>
                    <div className="text-xs text-emerald-200/80">Audience Approval</div>
                  </div>
                </div>

                <div className="rounded-2xl border border-indigo-500/25 bg-indigo-500/10 p-4 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-indigo-500/20 flex items-center justify-center shrink-0">
                    <TrendingUp className="w-6 h-6 text-indigo-400" />
                  </div>
                  <div>
                    <div className="text-xl font-extrabold text-white">
                      {media.popularity ? Math.round(media.popularity).toLocaleString() : 'Trending'}
                    </div>
                    <div className="text-xs text-indigo-200/80">Discovery Momentum</div>
                  </div>
                </div>
              </div>

              {/* Synopsis & Key Crew */}
              <div className="space-y-3">
                <p className="leading-relaxed text-sm sm:text-base text-zinc-200 max-w-4xl">
                  {media.overview || 'No synopsis available yet.'}
                </p>

                <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm pt-1">
                  {director && (
                    <div>
                      <span className="text-muted-foreground">Director: </span>
                      <Link
                        href={`/search?q=${encodeURIComponent(director)}`}
                        className="font-semibold text-white hover:text-primary transition-colors"
                      >
                        {director}
                      </Link>
                    </div>
                  )}
                  {writers && writers.length > 0 && (
                    <div>
                      <span className="text-muted-foreground">Key Crew: </span>
                      <span className="font-medium text-zinc-200">{writers.join(', ')}</span>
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
                      <div className="text-sm font-bold text-white group-hover:text-primary transition-colors">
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

        {/* Where to Watch (Verified Regional OTT & VPN Helper) */}
        <WatchProviders
          providers={media.availability}
          watchLinks={media.watchLinks}
          title={media.title}
        />

        {/* Official Trailer & Episode Guide Stage */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Film className="w-5 h-5 text-primary" />
            <h2 className="text-2xl font-bold text-foreground">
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
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground">Top Cast &amp; Characters</h2>
              <span className="text-xs text-muted-foreground">
                Click any actor to explore more titles
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {media.credits.cast.slice(0, 12).map((person, idx) => (
                <Link
                  key={`cast-${person.name}-${idx}`}
                  href={`/search?q=${encodeURIComponent(person.name)}`}
                  className="group rounded-2xl border border-border bg-card hover:border-primary/50 overflow-hidden transition-all shadow-xs"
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
                  <div className="p-3 space-y-0.5">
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
        <section className="rounded-2xl border border-border bg-card p-6 grid grid-cols-2 md:grid-cols-4 gap-6 shadow-xs">
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Release Date</div>
            <div className="text-sm sm:text-base font-bold text-foreground mt-1">
              {media.releaseDate
                ? new Date(media.releaseDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'TBA'}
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
        <section className="space-y-6">
          <SectionHeader title="User Reviews" />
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

        {/* Similar & Recommended */}
        <Suspense fallback={<div className="animate-pulse h-48 bg-muted rounded-md" />}>
          <SimilarMedia externalId={media.externalId} type={media.type as MediaType} />
        </Suspense>

        <Suspense fallback={<div className="animate-pulse h-48 bg-muted rounded-md" />}>
          <DiscoveryRows type={media.type as MediaType} />
        </Suspense>
      </div>
    </div>
  );
}
