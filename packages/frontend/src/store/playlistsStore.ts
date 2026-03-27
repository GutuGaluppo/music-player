import { create } from 'zustand';
import api from '@/services/api';
import type { IPlaylist } from '@/types';

interface PlaylistsState {
  playlists: IPlaylist[];
  isLoaded: boolean;
  isLoading: boolean;
}

interface PlaylistsActions {
  loadPlaylists: () => Promise<void>;
  createPlaylist: (name: string, description?: string, isPublic?: boolean) => Promise<IPlaylist>;
  updatePlaylist: (id: string, data: Partial<Pick<IPlaylist, 'name' | 'description' | 'isPublic'>>) => Promise<void>;
  deletePlaylist: (id: string) => Promise<void>;
  addTrack: (playlistId: string, trackId: string) => Promise<void>;
  removeTrack: (playlistId: string, trackId: string) => Promise<void>;
}

export const usePlaylistsStore = create<PlaylistsState & PlaylistsActions>()(
  (set, get) => ({
    playlists: [],
    isLoaded: false,
    isLoading: false,

    loadPlaylists: async () => {
      if (get().isLoading || get().isLoaded) return;
      set({ isLoading: true });
      try {
        const { data } = await api.get<IPlaylist[]>('/playlists');
        set({ playlists: data, isLoaded: true });
      } catch {
        // user not authenticated yet — ignore
      } finally {
        set({ isLoading: false });
      }
    },

    createPlaylist: async (name, description, isPublic = false) => {
      const { data } = await api.post<IPlaylist>('/playlists', {
        name,
        description,
        isPublic,
      });
      set((s) => ({ playlists: [data, ...s.playlists] }));
      return data;
    },

    updatePlaylist: async (id, updates) => {
      const { data } = await api.put<IPlaylist>(`/playlists/${id}`, updates);
      set((s) => ({
        playlists: s.playlists.map((p) => (p.id === id ? data : p)),
      }));
    },

    deletePlaylist: async (id) => {
      await api.delete(`/playlists/${id}`);
      set((s) => ({ playlists: s.playlists.filter((p) => p.id !== id) }));
    },

    addTrack: async (playlistId, trackId) => {
      const { data } = await api.post<IPlaylist>(
        `/playlists/${playlistId}/tracks/${trackId}`,
      );
      set((s) => ({
        playlists: s.playlists.map((p) => (p.id === playlistId ? data : p)),
      }));
    },

    removeTrack: async (playlistId, trackId) => {
      const { data } = await api.delete<IPlaylist>(
        `/playlists/${playlistId}/tracks/${trackId}`,
      );
      set((s) => ({
        playlists: s.playlists.map((p) => (p.id === playlistId ? data : p)),
      }));
    },
  }),
);
