import { MetadataRoute } from 'next';
import { getTrendingMedia } from '@/services/media/trending';
import { MediaType } from '@prisma/client';
import { EDITORIAL_GUIDES } from '@/data/guides';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://anitale.vercel.app';

  // Static & Hub routes
  const routes: MetadataRoute.Sitemap = [
    '',
    '/guides',
    '/live',
    '/premium',
    '/match',
    '/movie',
    '/show',
    '/anime',
    '/about',
    '/privacy',
    '/terms',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: route === '' || route === '/guides' ? 1 : 0.8,
  }));

  // Editorial SEO Guides
  EDITORIAL_GUIDES.forEach((guide) => {
    routes.push({
      url: `${baseUrl}/guides/${guide.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    });
  });

  try {
    const [trendingMovies, trendingShows, trendingAnime] = await Promise.all([
      getTrendingMedia(MediaType.MOVIE).catch(() => []),
      getTrendingMedia(MediaType.SERIES).catch(() => []),
      getTrendingMedia(MediaType.ANIME).catch(() => []),
    ]);

    const addToSitemap = (items: any[], pathPrefix: string) => {
      items.forEach((item) => {
        if (item.externalId) {
          const slug = item.title
            ? `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${item.externalId}`
            : item.externalId;
          routes.push({
            url: `${baseUrl}/${pathPrefix}/${slug}`,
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
    console.error('Error generating dynamic sitemap:', error);
  }

  return routes;
}
