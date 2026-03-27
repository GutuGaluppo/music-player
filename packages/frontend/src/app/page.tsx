'use client';

import { useEffect, useState } from 'react';
import { spotifyApi } from '@/services/api';
import { AlbumCard } from '@/components/ui/AlbumCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthStore } from '@/store/authStore';
import type {
  SpotifyNewReleasesResponse,
  SpotifyFeaturedPlaylistsResponse,
} from '@/types/spotify';

export default function HomePage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated());
  const user = useAuthStore((s) => s.user);

  const [newReleases, setNewReleases] = useState<SpotifyNewReleasesResponse | null>(null);
  const [featured, setFeatured] = useState<SpotifyFeaturedPlaylistsResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    setLoading(true);
    Promise.all([
      spotifyApi.getNewReleases(8),
      spotifyApi.getFeaturedPlaylists(8),
    ])
      .then(([nr, fp]) => {
        setNewReleases(nr.data as SpotifyNewReleasesResponse);
        setFeatured(fp.data as SpotifyFeaturedPlaylistsResponse);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-full gap-6 p-8">
        <h1 className="text-4xl font-bold text-white">Spotify Clone</h1>
        <p className="text-[#a7a7a7]">Log in to start listening.</p>
        <a
          href={`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/spotify`}
          className="bg-[#1DB954] text-black font-semibold py-3 px-8 rounded-full hover:bg-[#1ed760] transition-colors"
        >
          Log in with Spotify
        </a>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* Greeting */}
      <h1 className="text-2xl font-bold text-white">
        {user ? `Good to see you, ${user.displayName}` : 'Welcome back'}
      </h1>

      {/* Featured Playlists */}
      <section>
        <h2 className="text-xl font-bold text-white mb-4">Featured Playlists</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-3 p-4 bg-[#181818] rounded-lg">
                  <Skeleton className="w-full aspect-square" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))
            : featured?.playlists.items.map((p) => (
                <AlbumCard
                  key={p.id}
                  id={p.id}
                  name={p.name}
                  subtitle={p.description ?? `By ${p.owner.display_name}`}
                  imageUrl={p.images[0]?.url}
                  href={`https://open.spotify.com/playlist/${p.id}`}
                />
              ))}
        </div>
      </section>

      {/* New Releases */}
      <section>
        <h2 className="text-xl font-bold text-white mb-4">New Releases</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-3 p-4 bg-[#181818] rounded-lg">
                  <Skeleton className="w-full aspect-square" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))
            : newReleases?.albums.items.map((album) => (
                <AlbumCard
                  key={album.id}
                  id={album.id}
                  name={album.name}
                  subtitle={album.artists.map((a) => a.name).join(', ')}
                  imageUrl={album.images[0]?.url}
                  href={`/albums/${album.id}`}
                />
              ))}
        </div>
      </section>
    </div>
  );
}
