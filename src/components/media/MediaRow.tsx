'use client';

import { useRef } from 'react';
import { cn } from '@/lib/utils';

interface MediaRowProps {
  children: React.ReactNode;
  noPadding?: boolean;
}

export function MediaRow({ children, noPadding = false }: MediaRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  return (
    <div className="relative group">
      <div
        ref={rowRef}
        className="flex w-full overflow-x-auto gap-3 sm:gap-4 pb-4 pt-2 scrollbar-hide snap-x"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <div
          className={cn(
            'flex flex-nowrap gap-3 sm:gap-4',
            noPadding
              ? 'px-0'
              : "px-4 md:px-12 lg:px-16 after:content-[''] after:w-1 md:after:w-8 lg:after:w-12 after:shrink-0"
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
