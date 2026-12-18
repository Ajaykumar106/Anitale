import { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { PersonalizedHomeFeeds } from '@/components/recommendations/PersonalizedHomeFeeds';
import { TrendingSections } from '@/components/home/TrendingSections';
import { MediaRowSkeleton } from '@/components/media/MediaRowSkeleton';
import { SectionHeader } from '@/components/media/SectionHeader';
import { ContinueWatchingRow } from '@/components/media/ContinueWatchingRow';
import { getTrendingMedia, getDiscoverMedia } from '@/services/media/trending';
import { HeroBanner } from '@/components/media/HeroBanner';
import { MediaType } from '@prisma/client';
import { MediaRow } from '@/components/media/MediaRow';
import { MediaCard } from '@/components/media/MediaCard';
import { EDITORIAL_GUIDES } from '@/data/guides';
import { getUtcDaySeed } from '@/lib/cache';
import { ArrowRight, BookOpen, Clock, Radio, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Anitale — Watch Orders, Legal OTT Finder, Cast Ratings & Live Stream',
  description:
    'Discover where movies, series, and anime stream legally in India & globally. Browse watch orders, filler skippers, cast ratings, live demand streams, and Match Tonight.',
};

export const revalidate = 14400; // Refresh home discovery feeds every 4 hours

export default async function Home() {
  const daySeed = getUtcDaySeed();
  const rotateList = <T,>(arr: T[], step: number): T[] => {
    if (!arr || arr.length <= 1) return arr;
    const offset = step % arr.length;
    return [...arr.slice(offset), ...arr.slice(0, offset)];
  };

  const trendingAllRaw = await getTrendingMedia();
  const top10Raw = await getDiscoverMedia(MediaType.MOVIE, { top_rated: true });
  const trendingAll = rotateList(trendingAllRaw, daySeed * 2);
  const top10 = rotateList(top10Raw, daySeed * 3);

  const latestMovies = rotateList((await getDiscoverMedia(MediaType.MOVIE, { now_playing: true })) || [], daySeed);
  const latestSeries = rotateList((await getDiscoverMedia(MediaType.SERIES, { on_the_air: true })) || [], daySeed);
  const latestUpdates = [];
  for (let i = 0; i < 10; i++) {
    if (latestMovies[i]) latestUpdates.push(latestMovies[i]);
    if (latestSeries[i]) latestUpdates.push(latestSeries[i]);
  }

  const featuredGuides = EDITORIAL_GUIDES.slice(0, 4);

  const renderRow = (title: string, data: any[], href?: string) => {
    if (!data || data.length === 0) return null;
    return (
      <section>
        <SectionHeader title={title} href={href} linkText="View All" />
        <MediaRow>
          {data.map((media, index) => (
            <div
              key={`${title}-${media.type}-${media.externalId}-${index}`}
              className="w-[140px] sm:w-[160px] md:w-[180px] lg:w-[200px] flex-none"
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
    <div className="w-full pb-12 space-y-8 md:space-y-12">
      <Suspense fallback={<div className="w-full h-[75vh] md:h-[85vh] bg-muted animate-pulse" />}>
        {trendingAll && trendingAll.length > 0 && <HeroBanner items={trendingAll} />}
      </Suspense>

      {/* Feature Spotlight Strip */}
      <section className="px-4 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Link
            href="/guides"
            className="group rounded-2xl border border-border bg-card p-6 flex flex-col justify-between gap-4 hover:border-primary/60 transition-all shadow-sm"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                <BookOpen className="w-4 h-4" />
                Watch Orders &amp; Filler Skippers
              </div>
              <h2 className="text-lg font-extrabold text-foreground group-hover:text-primary transition-colors">
                Skip 150+ Hours of Anime Filler
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Curated canon guides for Naruto, One Piece, Solo Leveling, Hindi OTT lists &amp; Endings Explained.
              </p>
            </div>
            <Button variant="outline" size="sm" className="self-start gap-1.5 rounded-xl">
              Browse Guides <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>

          <Link
            href="/live"
            className="group rounded-2xl border border-red-500/25 bg-card p-6 flex flex-col justify-between gap-4 hover:border-red-500/60 transition-all shadow-sm"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-500">
                <Radio className="w-4 h-4 animate-pulse" />
                Anitale Live &amp; Demand
              </div>
              <h2 className="text-lg font-extrabold text-foreground group-hover:text-red-500 transition-colors">
                Watch Live Streams &amp; Demand Movies
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Join live scheduled rooms, unlock Subscriber Pass halls, or vote on what streams live next.
              </p>
            </div>
            <Button variant="outline" size="sm" className="self-start gap-1.5 rounded-xl border-red-500/30 text-red-500">
              Open Live Hub <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>

          <Link
            href="/match"
            className="group rounded-2xl border border-pink-500/25 bg-card p-6 flex flex-col justify-between gap-4 hover:border-pink-500/60 transition-all shadow-sm"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-pink-500">
                <Flame className="w-4 h-4" />
                Duo Mood Picker
              </div>
              <h2 className="text-lg font-extrabold text-foreground group-hover:text-pink-500 transition-colors">
                Match Tonight — Decide in 60s
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Filter by Hindi/English &amp; mood, swipe your picks, and challenge friends on WhatsApp.
              </p>
            </div>
            <Button variant="outline" size="sm" className="self-start gap-1.5 rounded-xl border-pink-500/30 text-pink-500">
              Start Matching <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </section>

      <div className="space-y-8 md:space-y-12">
        <Suspense fallback={<MediaRowSkeleton />}>
          <ContinueWatchingRow />
        </Suspense>

        {renderRow('Latest Releases & Updates', latestUpdates, '/releases')}

        {/* Editorial Guides Showcase */}
        <section className="px-4 md:px-12 lg:px-16 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                Featured Watch Guides &amp; Deep Dives
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Original interactive watch orders, manga continuation tables &amp; Hindi OTT guides
              </p>
            </div>
            <Link href="/guides" className="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1">
              All Guides <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredGuides.map((guide) => (
              <Link
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                className="group rounded-2xl overflow-hidden border border-border bg-card hover:border-primary/50 transition-all flex flex-col shadow-sm"
              >
                <div className="relative h-36 w-full bg-zinc-950 overflow-hidden">
                  <img
                    src={guide.coverImage}
                    alt={guide.title}
                    className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary text-primary-foreground">
                    {guide.category}
                  </span>
                </div>
                <div className="p-4 flex flex-col flex-1 justify-between space-y-2">
                  <h3 className="font-bold text-sm text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                    {guide.title}
                  </h3>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-primary" />
                      {guide.readTime}
                    </span>
                    <span className="text-primary font-semibold">Read &rarr;</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <PersonalizedHomeFeeds />

        <Suspense
          fallback={
            <div className="space-y-6 md:space-y-10">
              <section>
                <SectionHeader title="Trending Now" />
                <MediaRowSkeleton />
              </section>
              <section>
                <SectionHeader title="Popular Movies" />
                <MediaRowSkeleton />
              </section>
            </div>
          }
        >
          <TrendingSections />
        </Suspense>

        {renderRow('Top 10 Today', top10, '/movie')}
      </div>
    </div>
  );
}
