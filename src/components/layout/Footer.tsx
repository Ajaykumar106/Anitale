import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t bg-background mt-auto">
      <div className="container py-8 md:py-12 px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start gap-2 max-w-md">
            <span className="text-xl font-bold tracking-tight text-primary">Anitale</span>
            <p className="text-sm text-muted-foreground text-center md:text-left">
              Original watch-order guides, filler skippers, verified OTT availability, cast ratings, and mood discovery for movies, series, and anime.
            </p>
          </div>

          <nav className="flex flex-wrap justify-center gap-5 text-sm text-muted-foreground">
            <Link href="/guides" className="hover:text-primary transition-colors">
              Watch Guides
            </Link>
            <Link href="/live" className="hover:text-primary transition-colors">
              Live Stream
            </Link>
            <Link href="/premium" className="hover:text-amber-500 transition-colors font-semibold">
              Live Pass
            </Link>
            <Link href="/match" className="hover:text-primary transition-colors">
              Match Tonight
            </Link>
            <Link href="/about" className="hover:text-primary transition-colors">
              About Us
            </Link>
            <Link href="/privacy" className="hover:text-primary transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-primary transition-colors">
              Terms of Service
            </Link>
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>&copy; {new Date().getFullYear()} Anitale. All rights reserved.</span>
          <span>
            This product uses the TMDB API but is not endorsed or certified by TMDB. OTT availability data via JustWatch.
          </span>
        </div>
      </div>
    </footer>
  );
}
