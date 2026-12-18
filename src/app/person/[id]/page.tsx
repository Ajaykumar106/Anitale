import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TMDBAdapter } from '@/providers/tmdb/adapter';
import { PersonDetailClient } from '@/components/media/PersonDetailClient';

export const revalidate = 43200; // Refresh twice a day

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numericId = id.split('-').pop() || id;
  const tmdb = new TMDBAdapter(process.env.TMDB_API_KEY || 'dummy_key');
  const person = await tmdb.getPersonDetails(numericId);

  if (!person) {
    return { title: 'Cast Profile Not Found | Anitale' };
  }

  return {
    title: `${person.name} — Biography, Movies & Series | Anitale`,
    description:
      person.biography?.slice(0, 155) ||
      `Explore ${person.name}'s biography, top movies, web series, character roles, and OTT streaming links on Anitale.`,
  };
}

export default async function PersonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = id.split('-').pop() || id;
  const tmdb = new TMDBAdapter(process.env.TMDB_API_KEY || 'dummy_key');
  const person = await tmdb.getPersonDetails(numericId);

  if (!person) {
    notFound();
  }

  return <PersonDetailClient person={person} />;
}
