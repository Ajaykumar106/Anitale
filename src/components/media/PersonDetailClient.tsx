'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { ProviderPersonDetails } from '@/providers/types';
import { MediaCard } from '@/components/media/MediaCard';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Film,
  Tv,
  ChevronDown,
  ChevronUp,
  UserCheck,
  Search,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type TabKind = 'ALL' | 'MOVIE' | 'SERIES';

export function PersonDetailClient({ person }: { person: ProviderPersonDetails }) {
  const [bioExpanded, setBioExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKind>('ALL');

  const filteredCredits = useMemo(() => {
    if (activeTab === 'ALL') return person.credits;
    if (activeTab === 'MOVIE') return person.credits.filter((c) => c.type === 'MOVIE');
    return person.credits.filter((c) => c.type === 'SERIES' || c.type === 'ANIME');
  }, [person.credits, activeTab]);

  const movieCount = useMemo(
    () => person.credits.filter((c) => c.type === 'MOVIE').length,
    [person.credits]
  );
  const seriesCount = useMemo(
    () => person.credits.filter((c) => c.type === 'SERIES' || c.type === 'ANIME').length,
    [person.credits]
  );

  const hasLongBio = person.biography.length > 340;
  const displayedBio =
    bioExpanded || !hasLongBio
      ? person.biography
      : `${person.biography.slice(0, 340).trimEnd()}...`;

  return (
    <div className="container max-w-6xl mx-auto px-4 py-8 sm:py-10 space-y-10 animate-fade-in-up">
      {/* Back / Search Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/search"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Discovery
        </Link>
        <Link
          href={`/search?q=${encodeURIComponent(person.name)}`}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-bold text-foreground hover:border-primary/50 transition-colors"
        >
          <Search className="w-3.5 h-3.5 text-primary" />
          Search &ldquo;{person.name}&rdquo;
        </Link>
      </div>

      {/* Hero Bio Card */}
      <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row gap-6 sm:gap-8 items-start">
          {/* Portrait */}
          <div className="w-40 sm:w-48 md:w-56 aspect-[3/4] rounded-2xl overflow-hidden bg-muted border border-border shrink-0 mx-auto md:mx-0 shadow-md">
            {person.profilePath ? (
              <img
                src={`https://image.tmdb.org/t/p/w500${person.profilePath}`}
                alt={person.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-sm text-muted-foreground">
                No Photo
              </div>
            )}
          </div>

          {/* Info & Biography */}
          <div className="flex-1 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                <UserCheck className="w-3.5 h-3.5" />
                {person.knownForDepartment}
              </span>
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-muted-foreground">
                {person.credits.length} Known Credits
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              {person.name}
            </h1>

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs sm:text-sm text-muted-foreground">
              {person.birthday && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-primary" />
                  Born {person.birthday}
                  {person.deathday ? ` — Died ${person.deathday}` : ''}
                </span>
              )}
              {person.placeOfBirth && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-primary" />
                  {person.placeOfBirth}
                </span>
              )}
            </div>

            <div className="space-y-2 pt-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Biography &amp; Career Notes
              </h2>
              {person.biography ? (
                <div className="space-y-2">
                  <p className="text-sm sm:text-base leading-relaxed text-foreground/90 whitespace-pre-line">
                    {displayedBio}
                  </p>
                  {hasLongBio && (
                    <button
                      type="button"
                      onClick={() => setBioExpanded((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                    >
                      {bioExpanded ? (
                        <>
                          Show Less <ChevronUp className="w-3.5 h-3.5" />
                        </>
                      ) : (
                        <>
                          Read More <ChevronDown className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {person.name} is credited across {person.credits.length} popular titles in {person.knownForDepartment}. Explore their complete filmography and OTT availability below.
                </p>
              )}
            </div>

            {person.alsoKnownAs.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2">
                <span className="text-[11px] font-bold text-muted-foreground mr-1">Also Known As:</span>
                {person.alsoKnownAs.slice(0, 4).map((alias) => (
                  <span
                    key={alias}
                    className="rounded-lg bg-accent px-2 py-0.5 text-[11px] font-medium text-foreground"
                  >
                    {alias}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filmography Tabs & Grid */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-foreground">
              Known Movies, Series &amp; Roles
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Tap any poster to check watch links, language availability, and cast ratings.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'ALL' as const, label: `All (${person.credits.length})`, icon: Film },
              { id: 'MOVIE' as const, label: `Movies (${movieCount})`, icon: Film },
              { id: 'SERIES' as const, label: `Series / Anime (${seriesCount})`, icon: Tv },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all',
                  activeTab === tab.id
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-card text-foreground border-border hover:border-primary/40'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredCredits.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filteredCredits.map((credit) => (
              <div key={`${credit.type}-${credit.id}`} className="flex flex-col space-y-1">
                <MediaCard
                  id={credit.id}
                  title={credit.title}
                  type={credit.type}
                  posterPath={credit.posterPath}
                  year={credit.year ?? undefined}
                  rating={credit.rating && credit.rating > 0 ? credit.rating : undefined}
                />
                {(credit.character || credit.job) && (
                  <p className="text-[11px] text-muted-foreground line-clamp-1 px-0.5">
                    {credit.character ? `as ${credit.character}` : credit.job}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
            No titles found in this category for {person.name}.
          </div>
        )}
      </section>
    </div>
  );
}
