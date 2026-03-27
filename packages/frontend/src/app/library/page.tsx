'use client';

import { useEffect, useMemo, useState } from 'react';
import { FaGlobeAmericas, FaLock, FaMusic, FaPlus, FaTrash } from 'react-icons/fa';
import { useAuthStore } from '@/store/authStore';
import { useLikesStore } from '@/store/likesStore';
import { usePlaylistsStore } from '@/store/playlistsStore';
import { spotifyApi } from '@/services/api';
import { TrackRow } from '@/components/ui/TrackRow';
import { Skeleton } from '@/components/ui/Skeleton';
import { toTrack } from '@/utils/spotify';
import type { SpotifyBatchTracksResponse } from '@/types/spotify';
import type { ITrack, IPlaylist } from '@/types';

type Tab = 'playlists' | 'liked';

function isNonNullableTrack(
  track: SpotifyBatchTracksResponse['tracks'][number],
): track is NonNullable<SpotifyBatchTracksResponse['tracks'][number]> {
  return track !== null;
}

export default function LibraryPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated());
  const [tab, setTab] = useState<Tab>('playlists');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [playlistName, setPlaylistName] = useState('');
  const [playlistDescription, setPlaylistDescription] = useState('');
  const [playlistVisibility, setPlaylistVisibility] = useState(false);

  const likedTrackIds = useLikesStore((s) => s.likedTrackIds);
  const likedLoaded = useLikesStore((s) => s.isLoaded);
  const loadLikes = useLikesStore((s) => s.loadLikes);

  const playlists = usePlaylistsStore((s) => s.playlists);
  const playlistsLoaded = usePlaylistsStore((s) => s.isLoaded);
  const loadPlaylists = usePlaylistsStore((s) => s.loadPlaylists);
  const createPlaylist = usePlaylistsStore((s) => s.createPlaylist);
  const updatePlaylist = usePlaylistsStore((s) => s.updatePlaylist);
  const deletePlaylist = usePlaylistsStore((s) => s.deletePlaylist);
  const removeTrack = usePlaylistsStore((s) => s.removeTrack);

  const [likedTracks, setLikedTracks] = useState<ITrack[]>([]);
  const [playlistTracks, setPlaylistTracks] = useState<ITrack[]>([]);
  const [loadingTracks, setLoadingTracks] = useState(false);
  const [loadingPlaylistTracks, setLoadingPlaylistTracks] = useState(false);
  const [creatingPlaylist, setCreatingPlaylist] = useState(false);
  const [savingPlaylist, setSavingPlaylist] = useState(false);
  const [deletingPlaylist, setDeletingPlaylist] = useState(false);
  const [removingTrackId, setRemovingTrackId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    void loadPlaylists();
    void loadLikes();
  }, [isAuthenticated, loadPlaylists, loadLikes]);

  useEffect(() => {
    if (!playlistsLoaded) return;

    if (playlists.length === 0) {
      setSelectedPlaylistId(null);
      return;
    }

    const exists = playlists.some((playlist) => playlist.id === selectedPlaylistId);
    if (!selectedPlaylistId || !exists) {
      setSelectedPlaylistId(playlists[0].id);
    }
  }, [playlists, playlistsLoaded, selectedPlaylistId]);

  const selectedPlaylist = useMemo(
    () =>
      playlists.find((playlist) => playlist.id === selectedPlaylistId) ?? null,
    [playlists, selectedPlaylistId],
  );

  useEffect(() => {
    if (!selectedPlaylist) {
      setPlaylistName('');
      setPlaylistDescription('');
      setPlaylistVisibility(false);
      return;
    }

    setPlaylistName(selectedPlaylist.name);
    setPlaylistDescription(selectedPlaylist.description ?? '');
    setPlaylistVisibility(selectedPlaylist.isPublic);
  }, [selectedPlaylist]);

  useEffect(() => {
    const ids = Object.keys(likedTrackIds);
    if (!likedLoaded || ids.length === 0) {
      setLikedTracks([]);
      return;
    }

    let cancelled = false;
    setLoadingTracks(true);
    spotifyApi
      .getTracksBatch(ids)
      .then(({ data }) => {
        if (cancelled) return;

        const response = data as SpotifyBatchTracksResponse;
        setLikedTracks(response.tracks.filter(isNonNullableTrack).map(toTrack));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) {
          setLoadingTracks(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [likedTrackIds, likedLoaded]);

  useEffect(() => {
    if (!selectedPlaylist) {
      setPlaylistTracks([]);
      return;
    }

    const ids = selectedPlaylist.spotifyTrackIds;
    if (ids.length === 0) {
      setPlaylistTracks([]);
      return;
    }

    let cancelled = false;
    setLoadingPlaylistTracks(true);
    spotifyApi
      .getTracksBatch(ids)
      .then(({ data }) => {
        if (cancelled) return;

        const response = data as SpotifyBatchTracksResponse;
        setPlaylistTracks(response.tracks.filter(isNonNullableTrack).map(toTrack));
      })
      .catch(() => {
        if (!cancelled) {
          setPlaylistTracks([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingPlaylistTracks(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedPlaylist]);

  const handleCreatePlaylist = async () => {
    setCreatingPlaylist(true);
    try {
      const created = await createPlaylist(`My Playlist #${playlists.length + 1}`);
      setSelectedPlaylistId(created.id);
      setTab('playlists');
    } finally {
      setCreatingPlaylist(false);
    }
  };

  const handleSavePlaylist = async () => {
    if (!selectedPlaylist) return;

    const nextName = playlistName.trim();
    const nextDescription = playlistDescription.trim();
    if (!nextName) return;

    setSavingPlaylist(true);
    try {
      await updatePlaylist(selectedPlaylist.id, {
        name: nextName,
        description: nextDescription || undefined,
        isPublic: playlistVisibility,
      });
    } finally {
      setSavingPlaylist(false);
    }
  };

  const handleDeletePlaylist = async () => {
    if (!selectedPlaylist) return;

    setDeletingPlaylist(true);
    try {
      await deletePlaylist(selectedPlaylist.id);
    } finally {
      setDeletingPlaylist(false);
    }
  };

  const handleRemoveTrack = async (trackId: string) => {
    if (!selectedPlaylist) return;

    setRemovingTrackId(trackId);
    try {
      await removeTrack(selectedPlaylist.id, trackId);
    } finally {
      setRemovingTrackId(null);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-full items-center justify-center">
        <p className="text-[#a7a7a7]">Log in to see your library.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Your Library</h1>
          <p className="mt-1 text-sm text-[#a7a7a7]">
            Manage playlists and revisit your liked songs.
          </p>
        </div>
        <button
          onClick={() => void handleCreatePlaylist()}
          disabled={creatingPlaylist}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-[#f2f2f2] disabled:opacity-50"
        >
          <FaPlus size={12} />
          New playlist
        </button>
      </div>

      <div className="flex gap-2">
        {(['playlists', 'liked'] as Tab[]).map((currentTab) => (
          <button
            key={currentTab}
            onClick={() => setTab(currentTab)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === currentTab
                ? 'bg-white text-black'
                : 'bg-[#282828] text-[#a7a7a7] hover:text-white'
            }`}
          >
            {currentTab === 'playlists' ? 'Playlists' : 'Liked Songs'}
          </button>
        ))}
      </div>

      {tab === 'playlists' && (
        <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
          <section className="rounded-2xl border border-[#202020] bg-[#121212] p-3">
            <div className="mb-3 flex items-center justify-between px-2">
              <h2 className="text-sm font-semibold text-white">Playlists</h2>
              <span className="text-xs text-[#a7a7a7]">{playlists.length}</span>
            </div>

            <div className="space-y-2">
              {!playlistsLoaded ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-xl px-3 py-3">
                    <Skeleton className="h-12 w-12 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-36" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                ))
              ) : playlists.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#2a2a2a] px-4 py-8 text-center">
                  <p className="text-sm text-[#a7a7a7]">
                    No playlists yet. Create one to start organizing your tracks.
                  </p>
                </div>
              ) : (
                playlists.map((playlist: IPlaylist) => {
                  const isSelected = playlist.id === selectedPlaylistId;

                  return (
                    <button
                      key={playlist.id}
                      onClick={() => setSelectedPlaylistId(playlist.id)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${
                        isSelected
                          ? 'bg-[#232323]'
                          : 'hover:bg-[#1a1a1a]'
                      }`}
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#2a2a2a] to-[#171717]">
                        <FaMusic size={14} className="text-[#b3b3b3]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">
                          {playlist.name}
                        </p>
                        <p className="truncate text-xs text-[#a7a7a7]">
                          {playlist.spotifyTrackIds.length} song
                          {playlist.spotifyTrackIds.length === 1 ? '' : 's'}
                        </p>
                      </div>
                      <div className="shrink-0 text-[#a7a7a7]">
                        {playlist.isPublic ? (
                          <FaGlobeAmericas size={13} />
                        ) : (
                          <FaLock size={13} />
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-[#202020] bg-[#121212] p-5">
            {!selectedPlaylist ? (
              <div className="flex min-h-[420px] items-center justify-center rounded-xl border border-dashed border-[#2a2a2a]">
                <p className="px-6 text-center text-sm text-[#a7a7a7]">
                  Choose a playlist to edit its details and review saved tracks.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_220px]">
                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="playlist-name"
                        className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#a7a7a7]"
                      >
                        Playlist name
                      </label>
                      <input
                        id="playlist-name"
                        type="text"
                        value={playlistName}
                        onChange={(e) => setPlaylistName(e.target.value)}
                        className="w-full rounded-xl border border-[#2a2a2a] bg-[#181818] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#4d4d4d]"
                        placeholder="My playlist"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="playlist-description"
                        className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#a7a7a7]"
                      >
                        Description
                      </label>
                      <textarea
                        id="playlist-description"
                        value={playlistDescription}
                        onChange={(e) => setPlaylistDescription(e.target.value)}
                        rows={4}
                        className="w-full resize-none rounded-xl border border-[#2a2a2a] bg-[#181818] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#4d4d4d]"
                        placeholder="Add a short description for this playlist"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#202020] bg-[#181818] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#a7a7a7]">
                      Visibility
                    </p>
                    <div className="mt-3 flex items-center justify-between rounded-xl bg-[#121212] px-3 py-3">
                      <div>
                        <p className="text-sm font-medium text-white">
                          {playlistVisibility ? 'Public playlist' : 'Private playlist'}
                        </p>
                        <p className="mt-1 text-xs text-[#a7a7a7]">
                          {playlistVisibility
                            ? 'Anyone with access can view it.'
                            : 'Only you can access this playlist.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={playlistVisibility}
                        onClick={() => setPlaylistVisibility((current) => !current)}
                        className={`relative h-7 w-12 rounded-full transition-colors ${
                          playlistVisibility ? 'bg-[#1DB954]' : 'bg-[#3a3a3a]'
                        }`}
                      >
                        <span
                          className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-transform ${
                            playlistVisibility ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="mt-4 space-y-2 text-xs text-[#a7a7a7]">
                      <p>{selectedPlaylist.spotifyTrackIds.length} saved tracks</p>
                      <p>
                        Created{' '}
                        {new Date(selectedPlaylist.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="mt-5 flex gap-2">
                      <button
                        onClick={() => void handleSavePlaylist()}
                        disabled={savingPlaylist || playlistName.trim().length === 0}
                        className="flex-1 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-[#f2f2f2] disabled:opacity-50"
                      >
                        {savingPlaylist ? 'Saving...' : 'Save changes'}
                      </button>
                      <button
                        onClick={() => void handleDeletePlaylist()}
                        disabled={deletingPlaylist}
                        className="rounded-full border border-[#333] px-4 py-2 text-sm font-medium text-[#f87171] transition-colors hover:border-[#5a2a2a] hover:bg-[#251313] disabled:opacity-50"
                      >
                        {deletingPlaylist ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-white">Tracks</h3>
                      <p className="text-sm text-[#a7a7a7]">
                        Review and remove tracks already saved in this playlist.
                      </p>
                    </div>
                  </div>

                  {loadingPlaylistTracks ? (
                    <div className="space-y-2">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="flex items-center gap-4 px-4 py-2">
                          <Skeleton className="h-10 w-10 rounded" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-48" />
                            <Skeleton className="h-3 w-32" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : playlistTracks.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#2a2a2a] px-4 py-10 text-center">
                      <p className="text-sm text-[#a7a7a7]">
                        This playlist is empty for now. Add tracks from search or album views next.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {playlistTracks.map((track, index) => (
                        <div
                          key={track.id}
                          className="group flex items-center gap-2 rounded-lg"
                        >
                          <div className="min-w-0 flex-1">
                            <TrackRow
                              track={track}
                              index={index}
                              queue={playlistTracks}
                              showAlbum
                            />
                          </div>
                          <button
                            onClick={() => void handleRemoveTrack(track.id)}
                            disabled={removingTrackId === track.id}
                            className="mr-3 rounded-full p-2 text-[#a7a7a7] transition-colors hover:bg-[#202020] hover:text-white disabled:opacity-50"
                            aria-label={`Remove ${track.name} from playlist`}
                          >
                            <FaTrash size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {tab === 'liked' && (
        <section className="rounded-2xl border border-[#202020] bg-[#121212] p-5">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-white">Liked Songs</h2>
            <p className="text-sm text-[#a7a7a7]">
              Everything you heart will show up here.
            </p>
          </div>

          {loadingTracks ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-4 py-2">
                  <Skeleton className="h-10 w-10 rounded" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
              ))}
            </div>
          ) : likedTracks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#2a2a2a] px-4 py-10 text-center">
              <p className="text-sm text-[#a7a7a7]">
                {Object.keys(likedTrackIds).length === 0
                  ? 'No liked songs yet. Heart a track to save it here.'
                  : 'Loading liked songs...'}
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {likedTracks.map((track, i) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  index={i}
                  queue={likedTracks}
                  showAlbum
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
