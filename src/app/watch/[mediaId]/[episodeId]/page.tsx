import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Tv } from 'lucide-react';
import { getMediaDetails, getMediaAvailability, getMediaTrailer } from '@/services/media/details';
import { MediaType } from '@prisma/client';
import { VideoPlayerWrapper } from '@/components/media/VideoPlayerWrapper';
import { WatchProviders } from '@/components/media/WatchProviders';

export default async function WatchEpisodePage({
  params,
}: {
  params: Promise<{ mediaId: string; episodeId: string }>;
}) {
  const { mediaId, episodeId } = await params;

  let media: any = null;
  let availability: any[] = [];
  let trailerUrl: string | null = null;

  try {
    media = await getMediaDetails(mediaId, MediaType.SERIES);
    if (media) {
      [availability, trailerUrl] = await Promise.all([
        media.availability?.length
          ? Promise.resolve(media.availability)
          : getMediaAvailability(media.externalId, MediaType.SERIES, 'ALL'),
        media.trailerUrl
          ? Promise.resolve(media.trailerUrl)
          : getMediaTrailer(media.externalId, MediaType.SERIES),
      ]);
    }
  } catch {
    // ignore fallback
  }

  const title = media?.title || 'Series Episode Guide';
  const backLink = `/show/${mediaId}`;

  return (
    <div className="container max-w-5xl py-8 space-y-6 px-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Link href={backLink}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="text-muted-foreground text-sm">Episode Reference: {episodeId}</p>
          </div>
        </div>
        <Link href={backLink}>
          <Button variant="outline" size="sm" className="gap-2">
            <Tv className="w-4 h-4" />
            All Seasons & Cast
          </Button>
        </Link>
      </div>

      <VideoPlayerWrapper
        tmdbId={media?.externalId || mediaId}
        mediaId={media?.id}
        type="SERIES"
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
    </div>
  );
}
