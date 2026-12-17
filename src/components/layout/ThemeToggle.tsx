"use client";

import React, { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';

const THEME_EVENT = 'anitale-theme-change';

function subscribeTheme(cb: () => void) {
  window.addEventListener('storage', cb);
  window.addEventListener(THEME_EVENT, cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener(THEME_EVENT, cb);
  };
}

function getThemeSnapshot(): 'dark' | 'light' {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, () => 'dark');

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    if (next === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem('anitale-theme', next);
      window.dispatchEvent(new Event(THEME_EVENT));
    } catch {
      // ignore
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={toggleTheme}
      className="h-9 px-2.5 sm:px-3 gap-1.5 rounded-xl border-border bg-background/80 text-foreground hover:bg-accent"
      title={theme === 'dark' ? 'Switch to White Theme' : 'Switch to Dark Theme'}
      aria-label={theme === 'dark' ? 'Switch to White Theme' : 'Switch to Dark Theme'}
    >
      {theme === 'dark' ? (
        <>
          <Sun className="w-4 h-4 text-amber-500" />
          <span className="hidden lg:inline text-xs font-semibold">White</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-indigo-600" />
          <span className="hidden lg:inline text-xs font-semibold">Dark</span>
        </>
      )}
    </Button>
  );
}
