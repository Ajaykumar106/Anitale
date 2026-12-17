"use client";

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Clock, Search, ArrowRight, Compass, ListChecks } from 'lucide-react';
import { EDITORIAL_GUIDES, GuideCategory } from '@/data/guides';
import { cn } from '@/lib/utils';

const CATEGORIES: Array<'All' | GuideCategory> = [
  'All',
  'Watch Order',
  'Hindi OTT Guide',
  'Manga Continuation',
  'Ending Explained',
];

export function GuidesClient() {
  const [activeCategory, setActiveCategory] = useState<'All' | GuideCategory>('All');
  const [query, setQuery] = useState('');

  const filteredGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EDITORIAL_GUIDES.filter((g) => {
      const catMatch = activeCategory === 'All' || g.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.subtitle.toLowerCase().includes(q) ||
        g.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, query]);

  return (
    <div className="space-y-8">
      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center bg-card border border-border rounded-2xl p-4 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={cn(
                'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all border',
                activeCategory === category
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                  : 'bg-background text-foreground hover:bg-accent border-border'
              )}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Naruto, Solo Leveling, Hindi..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/60"
          />
        </div>
      </div>

      {/* Articles Grid */}
      {filteredGuides.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredGuides.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="group flex flex-col rounded-2xl overflow-hidden border border-border bg-card hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 shadow-sm hover:shadow-xl"
            >
              <div className="relative h-52 w-full overflow-hidden bg-zinc-950">
                <img
                  src={guide.coverImage}
                  alt={guide.title}
                  className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-primary text-primary-foreground shadow">
                    {guide.category}
                  </span>
                  {guide.checklist && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 backdrop-blur-md">
                      <ListChecks className="w-3 h-3" />
                      Interactive Tracker
                    </span>
                  )}
                </div>
                <div className="absolute bottom-3 left-4 right-4 flex items-center gap-3 text-xs text-zinc-200">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-primary" />
                    {guide.readTime}
                  </span>
                  <span>•</span>
                  <span>{guide.updatedAt}</span>
                </div>
              </div>

              <div className="p-5 flex flex-col flex-1 space-y-3">
                <h2 className="text-lg font-bold text-foreground leading-snug group-hover:text-primary transition-colors line-clamp-2">
                  {guide.title}
                </h2>
                <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed flex-1">
                  {guide.subtitle}
                </p>
                <div className="pt-2 flex items-center justify-between text-xs font-semibold text-primary">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    Read Full Guide
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-3">
          <Compass className="w-8 h-8 text-primary mx-auto" />
          <h3 className="text-lg font-bold text-foreground">No guides matched &ldquo;{query}&rdquo;</h3>
          <p className="text-sm text-muted-foreground">
            Try clearing your filter or searching for Naruto, One Piece, Solo Leveling, Hindi, or MCU.
          </p>
        </div>
      )}
    </div>
  );
}
