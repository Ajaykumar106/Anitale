import { MetadataRoute } from 'next';
import { getTrendingMedia } from '@/services/media/trending';
import { MediaType } from '@prisma/client';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://anitale.vercel.app';

  // Static routes
  const routes: MetadataRoute.Sitemap = ['', '/movie', '/show', '/anime', '/news'].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: route === '' ? 1 : 0.8,
  }));

  try {
    // Fetch trending data to build dynamic sitemap for top movies and shows
    const [trendingMovies, trendingShows, trendingAnime] = await Promise.all([
      getTrendingMedia(MediaType.MOVIE).catch(() => []),
      getTrendingMedia(MediaType.SERIES).catch(() => []),
      getTrendingMedia(MediaType.ANIME).catch(() => [])
    ]);

    const addToSitemap = (items: any[], pathPrefix: string) => {
      items.forEach(item => {
        if (item.externalId) {
          routes.push({
            url: `${baseUrl}/${pathPrefix}/${item.externalId}`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.6,
          });
        }
      });
    };

    addToSitemap(trendingMovies, 'movie');
    addToSitemap(trendingShows, 'show');
    addToSitemap(trendingAnime, 'anime');
  } catch (error) {
    console.error("Error generating dynamic sitemap:", error);
  }

  return routes;
}
