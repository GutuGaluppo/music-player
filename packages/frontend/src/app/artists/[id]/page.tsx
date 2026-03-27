'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { spotifyApi } from '@/services/api';
import { TrackRow } from '@/components/ui/TrackRow';
import { AlbumCard } from '@/components/ui/AlbumCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { toTrack, toAlbum, formatFollowers, releaseYear } from '@/utils/spotify';
import type {
  SpotifyArtist,
  SpotifyTopTracksResponse,
  SpotifyArtistAlbumsResponse,
} from '@/types/spotify';
import type { ITrack, IAlbum } from '@/types';

export default function ArtistPage() {
  const { id } = useParams<{ id: string }>();
  const [artist, setArtist] = useState<SpotifyArtist | null>(null);
  const [tracks, setTracks] = useState<ITrack[]>([]);
  const [albums, setAlbums] = useState<IAlbum[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      spotifyApi.getArtist(id),
      spotifyApi.getArtistTopTracks(id),
      spotifyApi.getArtistAlbums(id, 12),
    ])
      .then(([a, t, al]) => {
        setArtist(a.data as SpotifyArtist);
        setTracks(
          ((t.data as SpotifyTopTracksResponse).tracks ?? []).map(toTrack),
        );
        setAlbums(
          ((al.data as SpotifyArtistAlbumsResponse).items ?? []).map(toAlbum),
        );
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-64 w-full rounded-none" />
        <div className="px-6 space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
    );
  }

  if (!artist) {
    return (
      <div className="flex items-center justify-center min-h-full">
        <p className="text-[#a7a7a7]">Artist not found.</p>
      </div>
    );
  }

  const headerImage = artist.images[0]?.url;

  return (
    <div className="pb-8">
      {/* Hero */}
      <div className="relative h-64 flex items-end p-6 bg-[#282828]">
        {headerImage && (
          <Image
            src={headerImage}
            alt={artist.name}
            fill
            className="object-cover object-top opacity-40"
            sizes="100vw"
            priority
          />
        )}
        <div className="relative z-10">
          <p className="text-xs text-white font-semibold mb-1 uppercase tracking-widest">
            Artist
          </p>
          <h1 className="text-5xl font-black text-white">{artist.name}</h1>
          <p className="text-[#a7a7a7] text-sm mt-2">
            {formatFollowers(artist.followers.total)}
          </p>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Top Tracks */}
        {tracks.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-white mb-4">Popular</h2>
            <div className="space-y-1">
              {tracks.slice(0, 5).map((track, i) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  index={i}
                  queue={tracks}
                  showAlbum
                />
              ))}
            </div>
          </section>
        )}

        {/* Discography */}
        {albums.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-white mb-4">Discography</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {albums.map((album) => (
                <AlbumCard
                  key={album.id}
                  id={album.id}
                  name={album.name}
                  subtitle={releaseYear(album.releaseDate)}
                  imageUrl={album.images[0]?.url}
                  href={`/albums/${album.id}`}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
