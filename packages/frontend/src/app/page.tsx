'use client';

import { usePlayerStore } from '@/store/playerStore';
import type { ITrack } from '@/types';

// Free audio sample for local testing
const DEMO_TRACK: ITrack = {
  id: 'demo-1',
  name: 'Demo Track',
  artists: [{ id: 'artist-1', name: 'Demo Artist' }],
  album: {
    id: 'album-1',
    name: 'Demo Album',
    images: [{ url: 'https://i.scdn.co/image/ab67616d0000b273' }],
  },
  durationMs: 30000,
  popularity: 80,
  previewUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  externalUrls: { spotify: '' },
};

export default function Page() {
  const playTrack = usePlayerStore((s) => s.playTrack);
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);

  return (
    <div className="flex min-h-[calc(100vh-90px)] flex-col items-center justify-center p-8">
      <div className="text-center max-w-md">
        <h1 className="text-5xl font-bold mb-2 text-white">Spotify Clone</h1>
        <p className="text-[#a7a7a7] mb-10 text-lg">
          Full-stack music player — Phase 5
        </p>

        <div className="bg-[#181818] rounded-xl p-6 border border-[#282828]">
          <h2 className="text-white font-semibold mb-4">Player Demo</h2>

          {currentTrack ? (
            <div className="mb-4 text-sm text-[#a7a7a7]">
              <p>
                Now{' '}
                <span
                  className={isPlaying ? 'text-[#1DB954]' : 'text-white'}
                >
                  {isPlaying ? 'playing' : 'paused'}
                </span>
                :
              </p>
              <p className="text-white font-medium">{currentTrack.name}</p>
              <p>{currentTrack.artists.map((a) => a.name).join(', ')}</p>
            </div>
          ) : (
            <p className="text-[#a7a7a7] text-sm mb-4">No track loaded</p>
          )}

          <button
            onClick={() => playTrack(DEMO_TRACK)}
            className="bg-[#1DB954] text-black font-semibold py-3 px-8 rounded-full hover:bg-[#1ed760] transition-colors text-sm"
          >
            Load Demo Track
          </button>

          <p className="text-[#535353] text-xs mt-4">
            Use the player bar below to control playback.
            <br />
            Connect Spotify OAuth to play real tracks.
          </p>
        </div>
      </div>
    </div>
  );
}
