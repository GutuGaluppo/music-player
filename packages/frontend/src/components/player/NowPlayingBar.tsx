'use client';

import { usePlayer } from '@/hooks/usePlayer';
import { TrackInfo } from './TrackInfo';
import { PlayerControls } from './PlayerControls';
import { VolumeControl } from './VolumeControl';

export function NowPlayingBar() {
  const { seekTo } = usePlayer();

  return (
    <div className="fixed bottom-0 left-0 right-0 h-[90px] bg-[#181818] border-t border-[#282828] flex items-center px-4 z-50">
      <TrackInfo />
      <PlayerControls seekTo={seekTo} />
      <VolumeControl />
    </div>
  );
}
