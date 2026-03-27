'use client';

import { FaVolumeOff, FaVolumeLow, FaVolumeHigh } from 'react-icons/fa6';
import { usePlayerStore } from '@/store/playerStore';

export function VolumeControl() {
  const volume = usePlayerStore((s) => s.volume);
  const isMuted = usePlayerStore((s) => s.isMuted);
  const setVolume = usePlayerStore((s) => s.setVolume);
  const toggleMute = usePlayerStore((s) => s.toggleMute);

  const effectiveVolume = isMuted ? 0 : volume;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(Number(e.target.value) / 100);
  };

  const VolumeIcon =
    effectiveVolume === 0
      ? FaVolumeOff
      : effectiveVolume < 0.5
        ? FaVolumeLow
        : FaVolumeHigh;

  return (
    <div className="flex items-center gap-2 w-[30%] justify-end">
      <button
        onClick={toggleMute}
        className="text-[#a7a7a7] hover:text-white transition-colors"
        aria-label={isMuted ? 'Unmute' : 'Mute'}
      >
        <VolumeIcon size={16} />
      </button>

      <div className="w-24">
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(effectiveVolume * 100)}
          onChange={handleChange}
          className="player-range w-full"
          style={
            { '--pct': `${Math.round(effectiveVolume * 100)}%` } as React.CSSProperties
          }
          aria-label="Volume"
        />
      </div>
    </div>
  );
}
