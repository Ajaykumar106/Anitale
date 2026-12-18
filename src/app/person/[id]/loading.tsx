export default function PersonLoading() {
  return (
    <div className="container max-w-6xl mx-auto px-4 py-10 space-y-8 animate-pulse">
      <div className="h-5 w-36 rounded bg-muted/70" />
      <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 flex flex-col md:flex-row gap-6">
        <div className="w-40 sm:w-48 md:w-56 aspect-[3/4] rounded-2xl bg-muted/80 mx-auto md:mx-0 shrink-0" />
        <div className="flex-1 space-y-4">
          <div className="h-5 w-28 rounded-full bg-muted/70" />
          <div className="h-9 w-64 rounded-lg bg-muted/80" />
          <div className="h-4 w-52 rounded bg-muted/60" />
          <div className="space-y-2 pt-2">
            <div className="h-4 w-full rounded bg-muted/60" />
            <div className="h-4 w-11/12 rounded bg-muted/60" />
            <div className="h-4 w-4/5 rounded bg-muted/60" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="aspect-[2/3] rounded-xl bg-muted/70" />
            <div className="h-3.5 w-3/4 rounded bg-muted/60" />
          </div>
        ))}
      </div>
    </div>
  );
}
