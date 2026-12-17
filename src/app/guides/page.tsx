import { Metadata } from 'next';
import { GuidesClient } from '@/components/guides/GuidesClient';
import { BookOpen, ShieldCheck, Flame } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Watch Orders, Filler Guides & Ending Explained',
  description:
    'In-depth anime and movie watch orders, filler skipper trackers, Hindi OTT guides, manga continuations, and spoiler-safe ending explanations.',
};

export default function GuidesPage() {
  return (
    <div className="container max-w-7xl mx-auto px-4 py-10 space-y-10">
      {/* Editorial Hero Header */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-8 md:p-12 shadow-sm">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 border border-primary/25 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary">
            <BookOpen className="w-3.5 h-3.5" />
            Anitale Editorial &amp; Watch Guides
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">
            Watch Orders, Filler Skippers &amp; Ending Explained
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            Skip hundreds of filler hours, find exact manga chapters after an anime finale, discover verified Hindi-dubbed OTT catalogs in India, and track your franchise progress right in your browser.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link href="/match">
              <Button className="gap-2 rounded-xl font-semibold">
                <Flame className="w-4 h-4" />
                Try Match Tonight Picker
              </Button>
            </Link>
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-500 font-medium">
              <ShieldCheck className="w-4 h-4" />
              100% Original Editorial Guides &amp; Legal OTT Links
            </span>
          </div>
        </div>
      </div>

      <GuidesClient />
    </div>
  );
}
