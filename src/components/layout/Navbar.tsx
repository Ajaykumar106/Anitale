import Link from 'next/link';
import { auth } from '@/lib/auth';
import { NotificationBell } from '@/components/notifications/NotificationBell';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Search, Radio } from 'lucide-react';

export async function Navbar() {
  const session = await auth();

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="container flex h-14 items-center gap-3 px-4">
        {/* Desktop Left */}
        <div className="mr-2 flex items-center">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <span className="text-lg font-extrabold tracking-tight text-primary">Anitale</span>
          </Link>
          <nav className="hidden md:flex items-center space-x-5 text-sm font-medium">
            <Link href="/movie" className="transition-colors hover:text-foreground text-foreground/70">Movies</Link>
            <Link href="/show" className="transition-colors hover:text-foreground text-foreground/70">Series</Link>
            <Link href="/anime" className="transition-colors hover:text-foreground text-foreground/70">Anime</Link>
            <Link href="/guides" className="transition-colors hover:text-primary text-primary font-semibold">Watch Guides</Link>
            <Link href="/live" className="inline-flex items-center gap-1.5 transition-colors hover:text-red-500 text-red-500 font-semibold">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              Live
            </Link>
            <Link href="/match" className="transition-colors hover:text-pink-500 text-pink-500 font-semibold">Match Tonight</Link>
          </nav>
        </div>

        <div className="flex flex-1 items-center justify-end gap-2">
          {/* Desktop Inline Quick Search */}
          <form action="/search" method="GET" className="hidden lg:flex items-center relative w-64">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 pointer-events-none" />
            <input
              type="text"
              name="q"
              placeholder="Search movies, anime, cast..."
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-border bg-card text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </form>

          {/* Search Icon (Mobile / Tablet) */}
          <Link href="/search" className="lg:hidden p-2 text-muted-foreground hover:text-foreground">
            <Search className="h-5 w-5" />
            <span className="sr-only">Search</span>
          </Link>

          {/* White / Dark Theme Toggle */}
          <ThemeToggle />

          {/* Desktop Right Nav */}
          <nav className="hidden md:flex items-center space-x-3 ml-1">
            {session?.user ? (
              <>
                {(session.user.role === 'ADMIN' || session.user.role === 'SUPER_ADMIN' || session.user.role === 'MODERATOR') && (
                  <Link
                    href="/admin/live"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold px-2.5 py-1 rounded-lg bg-red-500/15 text-red-500 border border-red-500/30 hover:bg-red-500/25 transition-colors"
                  >
                    Admin Panel ↗
                  </Link>
                )}
                <NotificationBell />
                <Link href="/watchlist" className="text-sm font-medium transition-colors hover:text-foreground/80">Watchlist</Link>
                <Link href="/profile" className="text-sm font-medium transition-colors hover:text-foreground/80">Profile</Link>
                <Link href="/api/auth/signout" className="text-sm font-medium transition-colors text-destructive hover:text-destructive/80">Logout</Link>
              </>
            ) : (
              <Link href="/login" className="text-sm font-semibold px-3 py-1.5 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity">
                Sign In
              </Link>
            )}
          </nav>
        </div>
      </div>
    </nav>
  );
}
