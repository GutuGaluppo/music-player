import { create } from 'zustand';
import api from '@/services/api';

interface LikesState {
  likedTrackIds: Record<string, true>;
  isLoaded: boolean;
  isLoading: boolean;
}

interface LikesActions {
  loadLikes: () => Promise<void>;
  like: (trackId: string) => Promise<void>;
  unlike: (trackId: string) => Promise<void>;
  toggleLike: (trackId: string) => Promise<void>;
  isLiked: (trackId: string) => boolean;
}

export const useLikesStore = create<LikesState & LikesActions>()((set, get) => ({
  likedTrackIds: {},
  isLoaded: false,
  isLoading: false,

  loadLikes: async () => {
    if (get().isLoading || get().isLoaded) return;
    set({ isLoading: true });
    try {
      const { data } = await api.get<string[]>('/likes');
      const map: Record<string, true> = {};
      data.forEach((id) => (map[id] = true));
      set({ likedTrackIds: map, isLoaded: true });
    } catch {
      // user not authenticated yet — ignore
    } finally {
      set({ isLoading: false });
    }
  },

  like: async (trackId) => {
    // Optimistic update
    set((s) => ({ likedTrackIds: { ...s.likedTrackIds, [trackId]: true } }));
    try {
      await api.post(`/likes/${trackId}`);
    } catch {
      // Revert on failure
      set((s) => {
        const next = { ...s.likedTrackIds };
        delete next[trackId];
        return { likedTrackIds: next };
      });
    }
  },

  unlike: async (trackId) => {
    // Optimistic update
    set((s) => {
      const next = { ...s.likedTrackIds };
      delete next[trackId];
      return { likedTrackIds: next };
    });
    try {
      await api.delete(`/likes/${trackId}`);
    } catch {
      // Revert on failure
      set((s) => ({ likedTrackIds: { ...s.likedTrackIds, [trackId]: true } }));
    }
  },

  toggleLike: async (trackId) => {
    const { isLiked, like, unlike } = get();
    if (isLiked(trackId)) {
      await unlike(trackId);
    } else {
      await like(trackId);
    }
  },

  isLiked: (trackId) => get().likedTrackIds[trackId] === true,
}));
