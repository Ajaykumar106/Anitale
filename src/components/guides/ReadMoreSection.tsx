'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { SpoilerBlock } from '@/components/guides/SpoilerBlock';

interface ReadMoreSectionProps {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  spoilerTitle?: string;
  spoilerBody?: string;
  defaultOpen?: boolean;
}

export function ReadMoreSection({
  id,
  heading,
  paragraphs,
  bullets,
  spoilerTitle,
  spoilerBody,
  defaultOpen = true,
}: ReadMoreSectionProps) {
  const needsCollapse =
    paragraphs.length > 1 || (bullets !== undefined && bullets.length > 4);
  const [expanded, setExpanded] = useState(defaultOpen && !needsCollapse ? true : defaultOpen);

  const visibleParagraphs = expanded ? paragraphs : paragraphs.slice(0, 1);
  const visibleBullets =
    expanded || !bullets ? bullets : bullets.slice(0, 4);

  return (
    <section
      id={id}
      className="space-y-4 scroll-mt-20 rounded-2xl border border-border/70 bg-card/50 p-5 sm:p-6 transition-all"
    >
      <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground tracking-tight">
        {heading}
      </h2>

      <div className="space-y-3.5 text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed">
        {visibleParagraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      {visibleBullets && visibleBullets.length > 0 && (
        <ul className="space-y-2.5 rounded-2xl border border-border bg-card p-4 sm:p-5">
          {visibleBullets.map((bullet, i) => (
            <li
              key={i}
              className="flex items-start gap-3 text-sm sm:text-base text-foreground"
            >
              <span className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
      )}

      {needsCollapse && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-bold text-primary hover:border-primary/50 hover:bg-primary/5 transition-all"
        >
          {expanded ? (
            <>
              Show Less <ChevronUp className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              Read More ({bullets && bullets.length > 4 ? `${bullets.length} steps` : 'Full breakdown'}) <ChevronDown className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      )}

      {spoilerTitle && spoilerBody && (
        <SpoilerBlock title={spoilerTitle} body={spoilerBody} />
      )}
    </section>
  );
}
