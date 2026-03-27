import type { SpotifyTrack, SpotifyArtist, SpotifyAlbumSimple } from '@/types/spotify';
import type { ITrack, IArtist, IAlbum } from '@/types';

export function toTrack(t: SpotifyTrack): ITrack {
  return {
    id: t.id,
    name: t.name,
    artists: t.artists.map((a) => ({ id: a.id, name: a.name })),
    album: {
      id: t.album.id,
      name: t.album.name,
      images: t.album.images,
    },
    durationMs: t.duration_ms,
    popularity: t.popularity,
    previewUrl: t.preview_url ?? undefined,
    externalUrls: t.external_urls,
  };
}

export function toArtist(a: SpotifyArtist): IArtist {
  return {
    id: a.id,
    name: a.name,
    images: a.images,
    followers: a.followers,
    genres: a.genres,
    externalUrls: a.external_urls,
  };
}

export function toAlbum(a: SpotifyAlbumSimple): IAlbum {
  return {
    id: a.id,
    name: a.name,
    artists: a.artists.map((ar) => ({
      id: ar.id,
      name: ar.name,
      images: [],
      followers: { total: 0 },
      genres: [],
      externalUrls: ar.external_urls,
    })),
    images: a.images,
    releaseDate: a.release_date,
    totalTracks: a.total_tracks,
    externalUrls: a.external_urls,
  };
}

export function formatDuration(ms: number): string {
  const min = Math.floor(ms / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  return `${min}:${sec.toString().padStart(2, '0')}`;
}

export function formatFollowers(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M followers`;
  if (count >= 1_000) return `${Math.round(count / 1_000).toLocaleString()}K followers`;
  return `${count.toLocaleString()} followers`;
}

export function releaseYear(date: string): string {
  return date.slice(0, 4);
}
