import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 py-6 space-y-6 animate-in fade-in duration-300">
      <Skeleton className="h-4 w-48 rounded-lg" />
      <div className="rounded-3xl border border-border bg-card p-5 sm:p-8 flex flex-col lg:flex-row gap-6">
        <Skeleton className="hidden lg:block w-[240px] aspect-[2/3] rounded-2xl shrink-0" />
        <div className="flex-1 space-y-4">
          <div className="flex lg:hidden items-center gap-3">
            <Skeleton className="w-[72px] aspect-[2/3] rounded-xl shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-6 w-3/4 rounded-lg" />
              <Skeleton className="h-4 w-1/2 rounded-lg" />
            </div>
          </div>
          <Skeleton className="hidden lg:block h-10 w-2/3 rounded-xl" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Skeleton className="h-16 rounded-2xl" />
            <Skeleton className="h-16 rounded-2xl" />
            <Skeleton className="h-16 rounded-2xl hidden sm:block" />
          </div>
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      </div>
      <Skeleton className="h-36 w-full rounded-2xl" />
    </div>
  );
}
