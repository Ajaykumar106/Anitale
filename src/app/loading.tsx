export default function Loading() {
  return (
    <div className="w-full px-4 md:px-12 lg:px-16 py-8 space-y-8 animate-pulse">
      {/* Hero / Header Skeleton */}
      <div className="w-full h-[220px] sm:h-[320px] rounded-3xl bg-muted/70 border border-border/50" />

      {/* Quick Row Skeleton */}
      <div className="space-y-4">
        <div className="h-6 w-48 rounded-lg bg-muted/80" />
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="aspect-[2/3] w-full rounded-xl bg-muted/70" />
              <div className="h-3.5 w-3/4 rounded bg-muted/70" />
              <div className="h-3 w-1/2 rounded bg-muted/50" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
