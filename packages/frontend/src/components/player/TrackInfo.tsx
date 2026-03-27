'use client';

import Image from 'next/image';
import { usePlayerStore } from '@/store/playerStore';
import { LikeButton } from './LikeButton';

export function TrackInfo() {
  const currentTrack = usePlayerStore((s) => s.currentTrack);

  if (!currentTrack) {
    return <div className="w-[30%] min-w-0" />;
  }

  const albumImage = currentTrack.album.images[0]?.url;
  const artistNames = currentTrack.artists.map((a) => a.name).join(', ');

  return (
    <div className="flex items-center gap-3 w-[30%] min-w-0">
      {albumImage ? (
        <Image
          src={albumImage}
          alt={currentTrack.album.name}
          width={56}
          height={56}
          className="rounded shrink-0"
        />
      ) : (
        <div className="w-14 h-14 bg-[#282828] rounded shrink-0" />
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm text-white truncate font-medium">
          {currentTrack.name}
        </p>
        <p className="text-xs text-[#a7a7a7] truncate">{artistNames}</p>
      </div>
      <LikeButton trackId={currentTrack.id} />
    </div>
  );
}
