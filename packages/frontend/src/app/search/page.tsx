'use client';

import { useState, useCallback } from 'react';
import { FaSearch } from 'react-icons/fa';
import { spotifyApi } from '@/services/api';
import { TrackRow } from '@/components/ui/TrackRow';
import { ArtistCard } from '@/components/ui/ArtistCard';
import { AlbumCard } from '@/components/ui/AlbumCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { toTrack } from '@/utils/spotify';
import { useAuthStore } from '@/store/authStore';
import type { SpotifySearchResponse, SpotifyTrack, SpotifyArtist, SpotifyAlbumSimple } from '@/types/spotify';
import type { ITrack } from '@/types';

function useDebounce<T extends (...args: Parameters<T>) => void>(fn: T, delay: number): T {
  let timer: ReturnType<typeof setTimeout>;
  return ((...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  }) as T;
}

export default function SearchPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated());
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SpotifySearchResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) { setResults(null); return; }
    setLoading(true);
    try {
      const { data } = await spotifyApi.search(q, 'track,artist,album', 6);
      setResults(data as SpotifySearchResponse);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSearch = useCallback(useDebounce(doSearch, 400), [doSearch]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    debouncedSearch(val);
  };

  const tracks: ITrack[] =
    results?.tracks?.items.map((t: SpotifyTrack) => toTrack(t)) ?? [];

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-full">
        <p className="text-[#a7a7a7]">Log in to search.</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Search input */}
      <div className="relative max-w-md">
        <FaSearch
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a7a7a7]"
        />
        <input
          type="text"
          value={query}
          onChange={handleChange}
          placeholder="What do you want to listen to?"
          className="w-full bg-[#242424] text-white placeholder-[#a7a7a7] text-sm pl-9 pr-4 py-2.5 rounded-full outline-none focus:ring-1 focus:ring-white"
        />
      </div>

      {loading && (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-2">
              <Skeleton className="w-10 h-10 rounded" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && results && (
        <>
          {/* Tracks */}
          {tracks.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-white mb-3">Tracks</h2>
              <div className="space-y-1">
                {tracks.map((track, i) => (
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

          {/* Artists */}
          {(results.artists?.items.length ?? 0) > 0 && (
            <section>
              <h2 className="text-lg font-bold text-white mb-3">Artists</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {results.artists?.items.map((a: SpotifyArtist) => (
                  <ArtistCard
                    key={a.id}
                    id={a.id}
                    name={a.name}
                    imageUrl={a.images[0]?.url}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Albums */}
          {(results.albums?.items.length ?? 0) > 0 && (
            <section>
              <h2 className="text-lg font-bold text-white mb-3">Albums</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {results.albums?.items.map((a: SpotifyAlbumSimple) => (
                  <AlbumCard
                    key={a.id}
                    id={a.id}
                    name={a.name}
                    subtitle={a.artists.map((ar) => ar.name).join(', ')}
                    imageUrl={a.images[0]?.url}
                    href={`/albums/${a.id}`}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {!loading && !results && (
        <p className="text-[#a7a7a7] text-sm">Search for artists, songs, or podcasts</p>
      )}
    </div>
  );
}
