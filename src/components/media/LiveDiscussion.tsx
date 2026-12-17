'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Radio, Crown, CheckCircle2, ArrowRight, Tv } from 'lucide-react';

interface LiveDiscussionProps {
  mediaTitle?: string;
}

export function LiveDiscussion({ mediaTitle }: LiveDiscussionProps) {
  const [requested, setRequested] = useState(false);

  const handleQuickDemand = async () => {
    if (!mediaTitle) return;
    setRequested(true);
    try {
      await fetch('/api/live/demand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          title: mediaTitle,
          audio: 'Hindi Dub',
        }),
      });
    } catch {
      // ignore
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div className="space-y-2 max-w-xl">
        <div className="inline-flex items-center gap-2 rounded-full bg-red-500/15 border border-red-500/30 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-500">
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          Anitale Live Broadcast &amp; Demand
        </div>
        <h3 className="text-xl font-bold text-foreground">
          {mediaTitle
            ? `Want "${mediaTitle}" in our next Live Stream?`
            : 'Watch Scheduled Live Streams & Demand Titles'}
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Request this title for upcoming live subscriber broadcasts (Hindi / Dual Audio) or jump straight to the Live Stream Theatre to see what is playing right now.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 shrink-0">
        {mediaTitle && (
          <Button
            type="button"
            variant={requested ? 'outline' : 'default'}
            onClick={handleQuickDemand}
            disabled={requested}
            className="gap-2 rounded-xl font-bold"
          >
            {requested ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Requested for Live!
              </>
            ) : (
              <>
                <Crown className="w-4 h-4 text-amber-300" />
                Demand for Live Stream
              </>
            )}
          </Button>
        )}

        <Link href={mediaTitle ? `/live?request=${encodeURIComponent(mediaTitle)}` : '/live'}>
          <Button variant="outline" className="gap-2 rounded-xl font-semibold">
            <Tv className="w-4 h-4" />
            Open Live Stream Hub
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
