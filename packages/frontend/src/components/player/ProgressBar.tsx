'use client';

import { usePlayerStore } from '@/store/playerStore';

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

interface ProgressBarProps {
  seekTo: (seconds: number) => void;
}

export function ProgressBar({ seekTo }: ProgressBarProps) {
  const progress = usePlayerStore((s) => s.progress);
  const duration = usePlayerStore((s) => s.duration);

  const percentage = duration > 0 ? (progress / duration) * 100 : 0;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const pct = Number(e.target.value);
    seekTo((pct / 100) * duration);
  };

  return (
    <div className="flex items-center gap-2 w-full">
      <span className="text-[11px] text-[#a7a7a7] w-9 text-right tabular-nums">
        {formatTime(progress)}
      </span>

      <div className="relative flex-1 group">
        <input
          type="range"
          min={0}
          max={100}
          step={0.1}
          value={percentage}
          onChange={handleChange}
          className="player-range w-full"
          style={{ '--pct': `${percentage}%` } as React.CSSProperties}
        />
      </div>

      <span className="text-[11px] text-[#a7a7a7] w-9 tabular-nums">
        {formatTime(duration)}
      </span>
    </div>
  );
}
