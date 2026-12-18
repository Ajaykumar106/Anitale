import { MediaType } from '@prisma/client';

export interface ProviderMediaResult {
  externalId: string;
  type: MediaType;
  title: string;
  originalTitle?: string;
  posterPath?: string;
  releaseDate?: Date;
}

export interface ProviderMediaDetails extends ProviderMediaResult {
  overview?: string;
  backdropPath?: string;
  status?: string;
  runtime?: number;
  originalLanguage?: string;
  tagline?: string;
  genres: string[];
  alternativeTitles: { title: string; language: string }[];
  availability?: ProviderAvailabilityData[];
  watchLinks?: Record<string, string>;
  trailerUrl?: string;
  voteAverage?: number;
  voteCount?: number;
  popularity?: number;
  budget?: number;
  revenue?: number;
  credits?: {
    cast: { id?: string; name: string; character: string; profilePath?: string }[];
    crew: { id?: string; name: string; job: string; profilePath?: string }[];
  };
  seasons?: {
    seasonNumber: number;
    name: string;
    episodeCount: number;
    posterPath: string | null;
  }[];
}

export interface ProviderPersonCreditItem {
  id: string;
  title: string;
  type: MediaType;
  posterPath: string | null;
  year: number | null;
  character?: string;
  job?: string;
  rating?: number;
  popularity?: number;
}

export interface ProviderPersonDetails {
  id: string;
  name: string;
  biography: string;
  birthday: string | null;
  deathday: string | null;
  placeOfBirth: string | null;
  knownForDepartment: string;
  profilePath: string | null;
  popularity: number;
  alsoKnownAs: string[];
  credits: ProviderPersonCreditItem[];
}

export interface ProviderEpisodeDetails {
  id: string;
  name: string;
  overview: string;
  episodeNumber: number;
  seasonNumber: number;
  runtime: number | null;
  stillPath: string | null;
  airDate: Date | null;
}

export interface ProviderAvailabilityData {
  providerExternalId: string;
  providerName: string;
  logoPath?: string;
  type: 'STREAM' | 'RENT' | 'BUY' | 'FREE';
  region: string;
}

export interface MetadataProvider {
  search(query: string, options?: { page?: number; type?: MediaType }): Promise<ProviderMediaResult[]>;
  getTrending(type?: MediaType): Promise<ProviderMediaResult[]>;
  getMediaDetails(externalId: string, type: MediaType): Promise<ProviderMediaDetails | null>;
  getSeasonDetails?(externalId: string, seasonNumber: number): Promise<ProviderEpisodeDetails[]>;
  getAvailability(externalId: string, type: MediaType, region: string): Promise<ProviderAvailabilityData[]>;
}
