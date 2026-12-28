import { Metadata } from 'next';
import { LiveStreamHub } from '@/components/live/LiveStreamHub';
import { Radio } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Anitale Live — Scheduled Broadcasts & On-Demand Requests',
  description:
    'Watch scheduled live broadcasts and request any movie, series, or anime in Hindi or English.',
};

export default async function LivePage({
  searchParams,
}: {
  searchParams: Promise<{ request?: string }>;
}) {
  const sp = await searchParams;

  return (
    <div className="container max-w-6xl mx-auto px-4 py-5 sm:py-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
          <Radio className="w-5 h-5 text-red-500 animate-pulse" />
          Anitale Live
        </h1>
        <span className="text-xs text-muted-foreground">
          Scheduled Premieres &amp; Live Requests
        </span>
      </div>

      <LiveStreamHub initialTitle={sp.request || ''} />
    </div>
  );
}
