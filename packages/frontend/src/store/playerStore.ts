import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ITrack } from '@/types';

export type RepeatMode = 'none' | 'one' | 'all';

interface PlayerState {
  currentTrack: ITrack | null;
  queue: ITrack[];
  queueIndex: number;
  isPlaying: boolean;
  volume: number;    // 0 to 1
  isMuted: boolean;
  progress: number;  // seconds elapsed
  duration: number;  // total seconds
  isShuffled: boolean;
  repeatMode: RepeatMode;
}

interface PlayerActions {
  playTrack: (track: ITrack, queue?: ITrack[], index?: number) => void;
  pause: () => void;
  resume: () => void;
  togglePlay: () => void;
  playNext: () => void;
  playPrevious: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setProgress: (seconds: number) => void;
  setDuration: (seconds: number) => void;
  setIsPlaying: (playing: boolean) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  clearPlayer: () => void;
}

export const usePlayerStore = create<PlayerState & PlayerActions>()(
  persist(
    (set, get) => ({
      // State
      currentTrack: null,
      queue: [],
      queueIndex: 0,
      isPlaying: false,
      volume: 0.7,
      isMuted: false,
      progress: 0,
      duration: 0,
      isShuffled: false,
      repeatMode: 'none',

      // Actions
      playTrack: (track, queue = [], index = 0) => {
        const newQueue = queue.length > 0 ? queue : [track];
        const newIndex = queue.length > 0 ? index : 0;
        set({
          currentTrack: track,
          queue: newQueue,
          queueIndex: newIndex,
          isPlaying: true,
          progress: 0,
          duration: 0,
        });
      },

      pause: () => set({ isPlaying: false }),
      resume: () => set({ isPlaying: true }),
      togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),

      playNext: () => {
        const { queue, queueIndex, repeatMode, isShuffled } = get();

        if (repeatMode === 'one') {
          set({ progress: 0, isPlaying: true });
          return;
        }

        let nextIndex: number;
        if (isShuffled) {
          nextIndex = Math.floor(Math.random() * queue.length);
        } else {
          nextIndex = queueIndex + 1;
        }

        if (nextIndex >= queue.length) {
          if (repeatMode === 'all') {
            nextIndex = 0;
          } else {
            set({ isPlaying: false, progress: 0 });
            return;
          }
        }

        set({
          currentTrack: queue[nextIndex],
          queueIndex: nextIndex,
          progress: 0,
          isPlaying: true,
        });
      },

      playPrevious: () => {
        const { queue, queueIndex, progress } = get();
        // If past 3s in, restart current track instead
        if (progress > 3) {
          set({ progress: 0 });
          return;
        }
        const prevIndex = Math.max(0, queueIndex - 1);
        set({
          currentTrack: queue[prevIndex],
          queueIndex: prevIndex,
          progress: 0,
          isPlaying: true,
        });
      },

      setVolume: (volume) => set({ volume, isMuted: volume === 0 }),
      toggleMute: () => set((s) => ({ isMuted: !s.isMuted })),
      setProgress: (progress) => set({ progress }),
      setDuration: (duration) => set({ duration }),
      setIsPlaying: (isPlaying) => set({ isPlaying }),

      toggleShuffle: () => set((s) => ({ isShuffled: !s.isShuffled })),

      cycleRepeat: () =>
        set((s) => ({
          repeatMode:
            s.repeatMode === 'none'
              ? 'all'
              : s.repeatMode === 'all'
                ? 'one'
                : 'none',
        })),

      clearPlayer: () =>
        set({
          currentTrack: null,
          queue: [],
          queueIndex: 0,
          isPlaying: false,
          progress: 0,
          duration: 0,
        }),
    }),
    {
      name: 'spotify-player',
      // Only persist volume preferences
      partialize: (state) => ({
        volume: state.volume,
        isMuted: state.isMuted,
        isShuffled: state.isShuffled,
        repeatMode: state.repeatMode,
      }),
    },
  ),
);
