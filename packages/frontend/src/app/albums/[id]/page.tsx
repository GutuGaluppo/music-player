'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { spotifyApi } from '@/services/api';
import { TrackRow } from '@/components/ui/TrackRow';
import { Skeleton } from '@/components/ui/Skeleton';
import { toTrack, releaseYear } from '@/utils/spotify';
import type { SpotifyAlbum } from '@/types/spotify';
import type { ITrack } from '@/types';

export default function AlbumPage() {
  const { id } = useParams<{ id: string }>();
  const [album, setAlbum] = useState<SpotifyAlbum | null>(null);
  const [tracks, setTracks] = useState<ITrack[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    spotifyApi
      .getAlbum(id)
      .then(({ data }) => {
        const a = data as SpotifyAlbum;
        setAlbum(a);
        setTracks(
          (a.tracks?.items ?? []).map((t) =>
            toTrack({ ...t, album: { id: a.id, name: a.name, images: a.images, album_type: a.album_type, artists: a.artists, release_date: a.release_date, total_tracks: a.total_tracks, external_urls: a.external_urls } }),
          ),
        );
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex gap-6">
          <Skeleton className="w-48 h-48 rounded shrink-0" />
          <div className="space-y-3 pt-4">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
      </div>
    );
  }

  if (!album) {
    return (
      <div className="flex items-center justify-center min-h-full">
        <p className="text-[#a7a7a7]">Album not found.</p>
      </div>
    );
  }

  const coverImage = album.images[0]?.url;

  return (
    <div className="pb-8">
      {/* Header */}
      <div className="flex items-end gap-6 p-6 bg-gradient-to-b from-[#282828] to-transparent">
        <div className="w-48 h-48 shrink-0 shadow-2xl">
          {coverImage ? (
            <Image
              src={coverImage}
              alt={album.name}
              width={192}
              height={192}
              className="rounded"
              priority
            />
          ) : (
            <div className="w-full h-full bg-[#282828] rounded" />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-xs text-white uppercase tracking-widest font-semibold mb-1">
            {album.album_type}
          </p>
          <h1 className="text-4xl font-black text-white mb-3 break-words">
            {album.name}
          </h1>
          <div className="flex flex-wrap items-center gap-1 text-sm text-[#a7a7a7]">
            {album.artists.map((a, i) => (
              <span key={a.id}>
                <Link
                  href={`/artists/${a.id}`}
                  className="text-white font-semibold hover:underline"
                >
                  {a.name}
                </Link>
                {i < album.artists.length - 1 && ','}
              </span>
            ))}
            <span>•</span>
            <span>{releaseYear(album.release_date)}</span>
            <span>•</span>
            <span>{album.total_tracks} songs</span>
          </div>
        </div>
      </div>

      {/* Track list */}
      <div className="px-6">
        {/* Header row */}
        <div className="grid grid-cols-[16px_1fr_40px] gap-4 px-4 py-2 text-xs text-[#a7a7a7] uppercase tracking-wider border-b border-[#282828] mb-2">
          <span>#</span>
          <span>Title</span>
          <span className="text-right">Duration</span>
        </div>

        <div className="space-y-1">
          {tracks.map((track, i) => (
            <TrackRow
              key={track.id}
              track={track}
              index={i}
              queue={tracks}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
