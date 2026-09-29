import { Skeleton } from "@/components/ui/skeleton";
import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="w-full min-h-screen bg-background flex flex-col pt-4 animate-in fade-in duration-500">
      <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
        {/* Top Video Player Skeleton */}
        <div className="w-full aspect-video bg-zinc-900 rounded-2xl overflow-hidden shadow-2xl border border-white/5 relative flex items-center justify-center">
           <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>

        {/* Content Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
          <div className="col-span-2 space-y-4">
            <Skeleton className="h-10 w-3/4 bg-zinc-900 rounded-xl" />
            <Skeleton className="h-6 w-1/4 bg-zinc-900 rounded-lg" />
            <div className="pt-4 space-y-2">
              <Skeleton className="h-4 w-full bg-zinc-900" />
              <Skeleton className="h-4 w-full bg-zinc-900" />
              <Skeleton className="h-4 w-4/5 bg-zinc-900" />
            </div>
          </div>
          <div className="col-span-1 space-y-6">
            <Skeleton className="h-[400px] w-full bg-zinc-900 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
