import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Tv } from 'lucide-react';
import { getMediaDetails, getMediaAvailability, getMediaTrailer } from '@/services/media/details';
import { MediaType } from '@prisma/client';
import { LiveDiscussion } from '@/components/media/LiveDiscussion';
import { VideoPlayerWrapper } from '@/components/media/VideoPlayerWrapper';
import { WatchProviders } from '@/components/media/WatchProviders';

export default async function WatchMoviePage({
  params,
}: {
  params: Promise<{ mediaId: string }>;
}) {
  const { mediaId } = await params;

  let media: any = null;
  let availability: any[] = [];
  let trailerUrl: string | null = null;

  try {
    media = await getMediaDetails(mediaId, MediaType.MOVIE);
    if (media) {
      [availability, trailerUrl] = await Promise.all([
        media.availability?.length
          ? Promise.resolve(media.availability)
          : getMediaAvailability(media.externalId, MediaType.MOVIE, 'ALL'),
        media.trailerUrl
          ? Promise.resolve(media.trailerUrl)
          : getMediaTrailer(media.externalId, MediaType.MOVIE),
      ]);
    }
  } catch {
    // ignore fallback
  }

  const title = media?.title || 'Movie Preview & OTT Guide';
  const backLink = `/movie/${mediaId}`;

  return (
    <div className="container max-w-5xl py-8 space-y-6 px-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Link href={backLink}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        </div>
        <Link href={backLink}>
          <Button variant="outline" size="sm" className="gap-2">
            <Tv className="w-4 h-4" />
            Full Cast & Ratings
          </Button>
        </Link>
      </div>

      <VideoPlayerWrapper
        tmdbId={media?.externalId || mediaId}
        mediaId={media?.id}
        type="MOVIE"
        title={title}
        backdropPath={media?.backdropPath}
        trailerUrl={trailerUrl || undefined}
      />

      <div id="where-to-watch-section">
        <WatchProviders
          providers={availability}
          watchLinks={media?.watchLinks}
          title={title}
        />
      </div>

      <LiveDiscussion />
    </div>
  );
}
