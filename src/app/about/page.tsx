import { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, ShieldCheck, Flame, Tv } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'About Anitale — Editorial Standards & Mission',
  description:
    'Learn how Anitale helps viewers discover legal OTT availability, skip anime filler with watch-order guides, and pick movies faster.',
};

export default function AboutPage() {
  return (
    <div className="container py-12 max-w-4xl mx-auto px-4 space-y-10">
      <div className="space-y-4">
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground">About Anitale</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Anitale is an independent entertainment discovery platform built to solve three everyday headaches for movie, TV, and anime fans: finding where titles stream legally in your country, knowing which filler episodes to skip, and picking what to watch without endless scrolling.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-border bg-card p-5 space-y-2 shadow-sm">
          <BookOpen className="w-6 h-6 text-primary" />
          <h2 className="font-bold text-foreground">Original Watch Guides</h2>
          <p className="text-sm text-muted-foreground">
            Curated anime watch orders, manga continuation tables, Hindi OTT roundups, and spoiler-safe ending analyses.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 space-y-2 shadow-sm">
          <Tv className="w-6 h-6 text-emerald-500" />
          <h2 className="font-bold text-foreground">Verified OTT Indexing</h2>
          <p className="text-sm text-muted-foreground">
            Regional India and US streaming, free, and rental availability powered by TMDB and JustWatch metadata.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 space-y-2 shadow-sm">
          <Flame className="w-6 h-6 text-pink-500" />
          <h2 className="font-bold text-foreground">Match Tonight Picker</h2>
          <p className="text-sm text-muted-foreground">
            An interactive mood and language matcher so friends and couples agree on a watch choice in under 60 seconds.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 space-y-4 text-sm sm:text-base text-muted-foreground leading-relaxed shadow-sm">
        <div className="flex items-center gap-2 font-bold text-foreground text-lg">
          <ShieldCheck className="w-5 h-5 text-emerald-500" />
          Editorial Integrity &amp; Attribution
        </div>
        <p>
          Anitale does not host, upload, or stream pirated movies or copyrighted video files. We display official trailers, verified ratings, cast biographies, and authorized links to streaming platforms.
        </p>
        <p>
          Metadata, posters, and regional provider badges are retrieved via The Movie Database (TMDB) API and JustWatch regional catalogs. Some outbound links to digital stores or privacy tools may include affiliate tracking at zero extra cost to users.
        </p>
        <p>
          Questions, corrections, or editorial partnerships? Contact our team at{' '}
          <span className="text-primary font-medium">editorial@anitale.com</span>.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/guides">
          <Button className="rounded-xl">Explore Watch Guides</Button>
        </Link>
        <Link href="/match">
          <Button variant="outline" className="rounded-xl">Try Match Tonight</Button>
        </Link>
      </div>
    </div>
  );
}
