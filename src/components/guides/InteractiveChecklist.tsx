"use client";

import React, { useSyncExternalStore } from 'react';
import { Check, RotateCcw, ListChecks } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { GuideChecklistItem } from '@/data/guides';

interface InteractiveChecklistProps {
  guideSlug: string;
  title?: string;
  description?: string;
  items: GuideChecklistItem[];
}

const CHECKLIST_EVENT = 'anitale-checklist-change';

function subscribeChecklist(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(CHECKLIST_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(CHECKLIST_EVENT, callback);
  };
}

export function InteractiveChecklist({
  guideSlug,
  title = 'Interactive Watch Tracker',
  description = 'Track your progress right here — automatically saved in your browser.',
  items,
}: InteractiveChecklistProps) {
  const storageKey = `anitale-guide-progress-${guideSlug}`;

  const rawValue = useSyncExternalStore(
    subscribeChecklist,
    () => {
      try {
        return localStorage.getItem(storageKey) || '[]';
      } catch {
        return '[]';
      }
    },
    () => '[]'
  );

  let checkedIds: string[] = [];
  try {
    const parsed = JSON.parse(rawValue);
    if (Array.isArray(parsed)) checkedIds = parsed;
  } catch {
    checkedIds = [];
  }

  const toggleItem = (id: string) => {
    const next = checkedIds.includes(id)
      ? checkedIds.filter((x) => x !== id)
      : [...checkedIds, id];
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      window.dispatchEvent(new Event(CHECKLIST_EVENT));
    } catch {
      // ignore
    }
  };

  const resetProgress = () => {
    try {
      localStorage.removeItem(storageKey);
      window.dispatchEvent(new Event(CHECKLIST_EVENT));
    } catch {
      // ignore
    }
  };

  const completedCount = checkedIds.length;
  const percent = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  return (
    <div className="rounded-2xl border border-border bg-card p-6 space-y-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-primary font-bold text-lg">
            <ListChecks className="w-5 h-5" />
            <h3>{title}</h3>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">{description}</p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-primary/15 text-primary border border-primary/25">
            {completedCount}/{items.length} Done ({percent}%)
          </span>
          {completedCount > 0 && (
            <button
              type="button"
              onClick={resetProgress}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              title="Reset checklist"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-primary to-emerald-500 transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Items */}
      <div className="space-y-2.5">
        {items.map((item) => {
          const isChecked = checkedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleItem(item.id)}
              className={cn(
                'w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left transition-all',
                isChecked
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-foreground'
                  : 'bg-background border-border hover:border-primary/40 text-foreground'
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={cn(
                    'w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors',
                    isChecked
                      ? 'bg-emerald-500 border-emerald-400 text-black'
                      : 'border-border bg-card'
                  )}
                >
                  {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
                <span className={cn('text-sm font-medium', isChecked && 'line-through text-muted-foreground')}>
                  {item.label}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {item.tag && (
                  <span
                    className={cn(
                      'text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full',
                      item.tag === 'Canon' && 'bg-emerald-500/15 text-emerald-300',
                      item.tag === 'Movie' && 'bg-indigo-500/15 text-indigo-300',
                      item.tag === 'Mixed' && 'bg-amber-500/15 text-amber-300',
                      item.tag === 'Read First' && 'bg-pink-500/15 text-pink-300'
                    )}
                  >
                    {item.tag}
                  </span>
                )}
                <span className="text-xs text-muted-foreground font-mono">{item.meta}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
