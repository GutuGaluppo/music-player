'use client';

import {
  FaShuffle,
  FaBackwardStep,
  FaPlay,
  FaPause,
  FaForwardStep,
} from 'react-icons/fa6';
import { TbRepeat, TbRepeatOnce } from 'react-icons/tb';
import { usePlayerStore } from '@/store/playerStore';
import { ProgressBar } from './ProgressBar';

interface PlayerControlsProps {
  seekTo: (seconds: number) => void;
}

export function PlayerControls({ seekTo }: PlayerControlsProps) {
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isShuffled = usePlayerStore((s) => s.isShuffled);
  const repeatMode = usePlayerStore((s) => s.repeatMode);
  const currentTrack = usePlayerStore((s) => s.currentTrack);

  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const playNext = usePlayerStore((s) => s.playNext);
  const playPrevious = usePlayerStore((s) => s.playPrevious);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const cycleRepeat = usePlayerStore((s) => s.cycleRepeat);

  const activeColor = 'text-[#1DB954]';
  const inactiveColor = 'text-[#a7a7a7] hover:text-white';

  return (
    <div className="flex flex-col items-center gap-2 w-[40%] max-w-[722px]">
      {/* Buttons row */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleShuffle}
          className={`${isShuffled ? activeColor : inactiveColor} transition-colors`}
          aria-label="Shuffle"
        >
          <FaShuffle size={16} />
        </button>

        <button
          onClick={playPrevious}
          disabled={!currentTrack}
          className={`${currentTrack ? inactiveColor : 'text-[#535353]'} transition-colors`}
          aria-label="Previous"
        >
          <FaBackwardStep size={18} />
        </button>

        <button
          onClick={togglePlay}
          disabled={!currentTrack}
          className="w-8 h-8 rounded-full bg-white flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? (
            <FaPause size={14} className="text-black" />
          ) : (
            <FaPlay size={14} className="text-black ml-0.5" />
          )}
        </button>

        <button
          onClick={playNext}
          disabled={!currentTrack}
          className={`${currentTrack ? inactiveColor : 'text-[#535353]'} transition-colors`}
          aria-label="Next"
        >
          <FaForwardStep size={18} />
        </button>

        <button
          onClick={cycleRepeat}
          className={`relative ${repeatMode !== 'none' ? activeColor : inactiveColor} transition-colors`}
          aria-label="Repeat"
        >
          {repeatMode === 'one' ? (
            <TbRepeatOnce size={18} />
          ) : (
            <TbRepeat size={18} />
          )}
          {repeatMode !== 'none' && (
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#1DB954]" />
          )}
        </button>
      </div>

      {/* Progress bar */}
      <ProgressBar seekTo={seekTo} />
    </div>
  );
}
