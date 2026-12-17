"use client";

import React, { useState } from 'react';
import { Eye, EyeOff, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SpoilerBlockProps {
  title: string;
  body: string;
}

export function SpoilerBlock({ title, body }: SpoilerBlockProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 space-y-2">
      <button
        type="button"
        onClick={() => setRevealed((r) => !r)}
        className="w-full flex items-center justify-between gap-3 text-left"
      >
        <div className="flex items-center gap-2 text-amber-600 dark:text-amber-300 font-semibold text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{title}</span>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-200 hover:bg-amber-500/25 transition-colors shrink-0">
          {revealed ? (
            <>
              <EyeOff className="w-3.5 h-3.5" /> Hide
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5" /> Reveal Spoiler
            </>
          )}
        </span>
      </button>

      <div
        className={cn(
          'text-sm leading-relaxed text-foreground transition-all duration-300',
          !revealed && 'blur-sm select-none opacity-40 cursor-pointer'
        )}
        onClick={() => !revealed && setRevealed(true)}
      >
        {body}
      </div>
    </div>
  );
}
