'use client';

import Image from 'next/image';
import { FaPlay, FaPause } from 'react-icons/fa6';
import { usePlayerStore } from '@/store/playerStore';
import { LikeButton } from '@/components/player/LikeButton';
import { formatDuration } from '@/utils/spotify';
import type { ITrack } from '@/types';

interface TrackRowProps {
  track: ITrack;
  index?: number;
  queue?: ITrack[];
  showAlbum?: boolean;
}

export function TrackRow({ track, index, queue, showAlbum = false }: TrackRowProps) {
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const togglePlay = usePlayerStore((s) => s.togglePlay);

  const isActive = currentTrack?.id === track.id;
  const isCurrentlyPlaying = isActive && isPlaying;

  const handleClick = () => {
    if (isActive) {
      togglePlay();
    } else {
      playTrack(track, queue ?? [track]);
    }
  };

  const albumImage = track.album.images[0]?.url;
  const artistNames = track.artists.map((a) => a.name).join(', ');

  return (
    <div
      onClick={handleClick}
      className={`group flex items-center gap-4 px-4 py-2 rounded hover:bg-[#282828] cursor-pointer transition-colors ${
        isActive ? 'bg-[#282828]' : ''
      }`}
    >
      {/* Index or play icon */}
      <div className="w-4 text-center shrink-0">
        {isCurrentlyPlaying ? (
          <FaPause size={12} className="text-[#1DB954] mx-auto" />
        ) : (
          <>
            <span
              className={`text-sm tabular-nums group-hover:hidden ${
                isActive ? 'text-[#1DB954]' : 'text-[#a7a7a7]'
              }`}
            >
              {index !== undefined ? index + 1 : ''}
            </span>
            <FaPlay
              size={12}
              className="text-white mx-auto hidden group-hover:block"
            />
          </>
        )}
      </div>

      {/* Album art (optional) */}
      {showAlbum && (
        <div className="w-10 h-10 shrink-0">
          {albumImage ? (
            <Image
              src={albumImage}
              alt={track.album.name}
              width={40}
              height={40}
              className="rounded"
            />
          ) : (
            <div className="w-10 h-10 bg-[#282828] rounded" />
          )}
        </div>
      )}

      {/* Track name + artists */}
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm truncate font-medium ${
            isActive ? 'text-[#1DB954]' : 'text-white'
          }`}
        >
          {track.name}
        </p>
        <p className="text-xs text-[#a7a7a7] truncate">{artistNames}</p>
      </div>

      {/* Duration + like */}
      <div className="flex items-center gap-4 shrink-0">
        <LikeButton trackId={track.id} size={14} />
        <span className="text-xs text-[#a7a7a7] tabular-nums w-10 text-right">
          {formatDuration(track.durationMs)}
        </span>
      </div>
    </div>
  );
}
