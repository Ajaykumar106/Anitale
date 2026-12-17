import { MediaType } from '@prisma/client';
import { getMediaDetails, getMediaAvailability, getMediaTrailer } from '@/services/media/details';
import { MediaDetail } from '@/components/media/MediaDetail';
import { notFound } from 'next/navigation';

import { Metadata } from 'next';
import { generateSEOMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const slugParts = resolvedParams.slug.split('-');
  const id = slugParts[slugParts.length - 1];

  try {
    const media = await getMediaDetails(id, MediaType.ANIME);
    if (!media) return {};

    return generateSEOMetadata({
      title: `${media.title} — Watch Order, OTT Platforms, Cast & Ratings`,
      description: media.overview || `Check legal streaming platforms, episode guide, cast, and ratings for ${media.title} on Anitale.`,
      url: `/anime/${resolvedParams.slug}`,
      image: media.posterPath ? `https://image.tmdb.org/t/p/w1280${media.backdropPath || media.posterPath}` : undefined,
      type: 'video.tv_show'
    });
  } catch {
    return {};
  }
}

export default async function AnimePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = await params;
  const slugParts = resolvedParams.slug.split('-');
  const id = slugParts[slugParts.length - 1];

  if (!id) notFound();

  let mappedMedia;

  try {
    const media = await getMediaDetails(id, MediaType.ANIME);
    if (!media) notFound();

    const existingAvailability = (media as any).availability;
    const [availability, trailerUrl] = await Promise.all([
      existingAvailability && existingAvailability.length > 0
        ? Promise.resolve(existingAvailability)
        : getMediaAvailability(media.externalId, MediaType.ANIME, 'ALL'),
      (media as any).trailerUrl
        ? Promise.resolve((media as any).trailerUrl)
        : getMediaTrailer(media.externalId, MediaType.ANIME),
    ]);

    mappedMedia = {
      id: (media as any).id,
      externalId: media.externalId,
      type: media.type,
      title: media.title,
      originalTitle: media.originalTitle || undefined,
      originalLanguage: (media as any).originalLanguage || undefined,
      tagline: (media as any).tagline || undefined,
      overview: media.overview || undefined,
      posterPath: media.posterPath || undefined,
      backdropPath: media.backdropPath || undefined,
      releaseDate: media.releaseDate || undefined,
      status: media.status || undefined,
      runtime: media.runtime || undefined,
      genres: (media as any).genres.map((g: any) => g.genre.name),
      alternativeTitles: (media as any).alternativeTitles.map((a: any) => ({ title: a.title, language: a.language || '' })),
      seasons: (media as any).seasons || [],
      availability: availability,
      watchLinks: (media as any).watchLinks || undefined,
      trailerUrl: trailerUrl || undefined,
      credits: (media as any).credits,
      voteAverage: (media as any).voteAverage,
      voteCount: (media as any).voteCount,
      popularity: (media as any).popularity,
    };
  } catch (error) {
    console.error(error);
    notFound();
  }

  return <MediaDetail media={mappedMedia as any} />;
}
