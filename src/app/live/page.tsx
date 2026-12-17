import { Metadata } from 'next';
import { LiveStreamHub } from '@/components/live/LiveStreamHub';
import { Crown, Radio } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Anitale Live — Scheduled Broadcasts & On-Demand Movie Requests',
  description:
    'Watch live scheduled premieres, join subscriber cinema rooms, and demand which movies or anime should stream live next in Hindi or English.',
};

export default async function LivePage({
  searchParams,
}: {
  searchParams: Promise<{ request?: string }>;
}) {
  const sp = await searchParams;

  return (
    <div className="container max-w-6xl mx-auto px-4 py-10 space-y-8">
      <div className="rounded-3xl border border-border bg-card p-7 sm:p-10 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 border border-red-500/30 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-500">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            Live Cinema &amp; Requests
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 px-3 py-1 text-xs font-bold text-amber-500">
            <Crown className="w-3.5 h-3.5" />
            Subscriber Pass Ready
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Anitale Live Stream &amp; Demand Queue
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
          Watch scheduled live broadcasts right here or request any movie, series, or anime in Hindi/English for upcoming live sessions.
        </p>
      </div>

      <LiveStreamHub initialTitle={sp.request || ''} />
    </div>
  );
}
