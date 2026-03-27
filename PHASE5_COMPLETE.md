# Phase 5: Music Player - ✅ COMPLETE

**Status**: Full music player implemented with HTML5 Audio, Zustand state management, and Spotify-like UI. TypeScript compiled successfully.

---

## What Was Implemented

### 1. AuthStore ✅

File: `packages/frontend/src/store/authStore.ts`

Zustand store (persisted via `localStorage`) for authentication state:

- `user` — logged-in user object (`IUser`)
- `accessToken` / `refreshToken` — JWT tokens
- `setTokens(access, refresh)` — store tokens after OAuth callback
- `setUser(user)` — update user profile
- `logout()` — clear all auth state
- `isAuthenticated()` — boolean helper

Persisted under key `spotify-auth` in localStorage.

### 2. PlayerStore ✅

File: `packages/frontend/src/store/playerStore.ts`

Zustand store for player state and actions:

**State:**

| Field | Type | Description |
|---|---|---|
| `currentTrack` | `ITrack \| null` | Track currently loaded |
| `queue` | `ITrack[]` | Playback queue |
| `queueIndex` | `number` | Current position in queue |
| `isPlaying` | `boolean` | Play/pause state |
| `volume` | `number` (0–1) | Volume level |
| `isMuted` | `boolean` | Mute toggle |
| `progress` | `number` | Seconds elapsed in current track |
| `duration` | `number` | Total track duration in seconds |
| `isShuffled` | `boolean` | Shuffle mode |
| `repeatMode` | `'none' \| 'one' \| 'all'` | Repeat cycle |

**Actions:**

| Action | Behavior |
|---|---|
| `playTrack(track, queue?, index?)` | Load track, set queue, start playing |
| `togglePlay()` | Toggle play/pause |
| `playNext()` | Advance queue (respects shuffle + repeat) |
| `playPrevious()` | Go back (restarts if >3s played) |
| `setVolume(0-1)` | Set volume, auto-unmutes |
| `toggleMute()` | Mute/unmute |
| `toggleShuffle()` | Toggle shuffle mode |
| `cycleRepeat()` | Cycle: none → all → one → none |
| `clearPlayer()` | Reset player state |

Persisted: `volume`, `isMuted`, `isShuffled`, `repeatMode` only.

### 3. API Service ✅

File: `packages/frontend/src/services/api.ts`

Axios instance with:

- Base URL from `NEXT_PUBLIC_BACKEND_URL`
- **Request interceptor**: reads JWT from `localStorage('spotify-auth')`, injects `Authorization: Bearer` header
- **Response interceptor**: auto-refreshes token on `401`, retries original request
- **`spotifyApi` helpers**: typed wrappers for all 11 Spotify backend endpoints

### 4. usePlayer Hook ✅

File: `packages/frontend/src/hooks/usePlayer.ts`

Manages the HTML5 `Audio` element lifecycle, bridging the Zustand store to the browser audio API:

- Creates `new Audio()` once on mount (client-side only)
- Listens to `timeupdate` → updates `progress` in store
- Listens to `durationchange` → updates `duration` in store
- Listens to `ended` → triggers `playNext()`
- Listens to `play`/`pause` → syncs `isPlaying` in store
- Reacts to `currentTrack` change → loads new `src`, auto-plays
- Reacts to `isPlaying` change → calls `audio.play()` / `audio.pause()`
- Reacts to `volume`/`isMuted` change → updates `audio.volume`
- Returns `seekTo(seconds)` for programmatic seeking

### 5. Player Components ✅

#### TrackInfo (`components/player/TrackInfo.tsx`)

- Album art (56×56, `next/image`, rounded)
- Track name (white, truncated)
- Artist names joined by `, ` (muted, truncated)
- Empty placeholder when no track loaded

#### ProgressBar (`components/player/ProgressBar.tsx`)

- Elapsed time / total time display (`0:00` format)
- Styled `<input type="range">` with CSS custom property `--pct`
- White fill up to current position, grey track ahead
- Thumb appears on hover; fill turns Spotify-green on hover
- Calls `seekTo()` on change

#### PlayerControls (`components/player/PlayerControls.tsx`)

- Shuffle button (green when active)
- Previous / Play-Pause / Next buttons
- Repeat button with cycle indicator dot (green when active)
- Play/Pause as white circle button with black icon
- Disabled state when no track loaded
- `ProgressBar` composed below the buttons

#### VolumeControl (`components/player/VolumeControl.tsx`)

- Dynamic icon: `FaVolumeOff` / `FaVolumeLow` / `FaVolumeHigh`
- Click icon to toggle mute
- Volume slider (same `.player-range` style as progress bar)

#### NowPlayingBar (`components/player/NowPlayingBar.tsx`)

- Fixed bottom bar, `z-50`, height `90px`
- Background `#181818`, top border `#282828`
- 3-column layout: `TrackInfo` | `PlayerControls` | `VolumeControl`
- Uses `usePlayer()` at the root; passes `seekTo` down

### 6. Layout & Styles ✅

**`app/layout.tsx`** updated:
- Wraps `{children}` in `<main className="pb-[90px]">` so content doesn't overlap the bar
- Imports and renders `<NowPlayingBar />` (client component in server layout)

**`app/globals.css`** updated with `.player-range` styles:
- Custom `<input type="range">` appearance for both WebKit and Firefox
- `--pct` CSS variable drives the fill gradient
- Thumb hidden by default, appears on hover
- Fill color: white at rest → Spotify green (#1DB954) on hover

---

## Component Architecture

```
layout.tsx (Server Component)
├── <main pb-[90px]>
│   └── {children}           (pages render here)
└── <NowPlayingBar />         (Client Component)
    ├── usePlayer()           (Audio element management)
    ├── <TrackInfo />         (album art + track/artist name)
    ├── <PlayerControls />    (shuffle/prev/play/next/repeat + progress)
    │   └── <ProgressBar />   (seek bar + time display)
    └── <VolumeControl />     (mute + volume slider)
```

## State Flow

```
User clicks "Play"
    │
    ▼
usePlayerStore.togglePlay()      ← direct action
    │
    ▼
usePlayer (hook) effect fires    ← listens to isPlaying
    │
    ▼
audio.play() / audio.pause()     ← HTML5 Audio API
    │
    ▼
audio 'timeupdate' event
    │
    ▼
setProgress(audio.currentTime)   ← back into store
    │
    ▼
ProgressBar re-renders           ← reads progress from store
```

---

## Build Status

✅ **Frontend**: Compiles with 0 errors (`tsc --noEmit`)
✅ **Type Safety**: Full TypeScript strict mode
✅ **SSR Safe**: Audio element created inside `useEffect` (client-only)

---

## File Structure

```
packages/frontend/src/
├── store/
│   ├── authStore.ts           (JWT + user state, persisted)
│   └── playerStore.ts         (player state + queue, persisted partially)
├── services/
│   └── api.ts                 (Axios + auto-refresh + spotifyApi helpers)
├── hooks/
│   └── usePlayer.ts           (HTML5 Audio lifecycle, store bridge)
├── components/
│   └── player/
│       ├── NowPlayingBar.tsx  (fixed bottom bar, root of player UI)
│       ├── TrackInfo.tsx      (album art + track name + artist)
│       ├── PlayerControls.tsx (controls + progress bar)
│       ├── ProgressBar.tsx    (seek bar + time display)
│       └── VolumeControl.tsx  (mute icon + volume slider)
└── app/
    ├── layout.tsx             (updated: NowPlayingBar + pb-[90px])
    ├── globals.css            (updated: .player-range styles)
    └── page.tsx               (updated: demo page with Load Demo Track)
```

---

## Testing Locally

### 1. Start Frontend

```bash
pnpm -F frontend dev
# Open http://localhost:3000
```

### 2. Test the Player

1. Open `http://localhost:3000`
2. Click **"Load Demo Track"** button
3. Player bar appears at the bottom with track info
4. Controls: Play/Pause, Next, Previous, Shuffle, Repeat, Volume, Seek

### 3. Test with Real Spotify Tracks

After completing Phase 3 auth setup:

```
1. Login via http://localhost:3001/auth/spotify
2. Get JWT token from callback URL
3. Use spotifyApi helpers to fetch a track
4. Call playTrack(track) from any component
```

```typescript
// Example: play a track from search results
import { spotifyApi } from '@/services/api';
import { usePlayerStore } from '@/store/playerStore';

const { data } = await spotifyApi.search('radiohead', 'track', 1);
const track = data.tracks.items[0]; // Spotify track object
usePlayerStore.getState().playTrack(track);
```

---

## Architecture Decisions

### 1. HTML5 Audio over Spotify Web Playback SDK

- Spotify Web Playback SDK requires Spotify Premium
- HTML5 Audio works with 30-second preview URLs (public API, no auth needed)
- Simpler implementation, no external SDK dependency
- Spotify Web Playback SDK can be added in a future phase for Premium users

### 2. Audio Element in Hook (not Store)

- The `Audio` object is a browser API — not serializable, not storable in Zustand
- The hook creates the Audio element via `useEffect` (SSR-safe)
- The `NowPlayingBar` is mounted at root layout level, so the Audio element persists throughout the app's lifetime
- Store holds only serializable state (strings, numbers, booleans)

### 3. Partial Store Persistence

- Persisted: `volume`, `isMuted`, `isShuffled`, `repeatMode` — user preferences
- Not persisted: `currentTrack`, `queue`, `isPlaying`, `progress` — ephemeral session state
- User preferences survive page refresh; playback state does not (by design)

### 4. `playPrevious` Restart Logic

- If more than 3 seconds into a track, "Previous" restarts the current track
- Only goes to the actual previous track if pressed within the first 3 seconds
- Matches Spotify's behavior

---

## Dependencies

No new packages installed — all required packages were already present:

```json
{
  "zustand": "^5.0.0",      // State management (Phase 1)
  "axios": "^1.7.0",        // HTTP client (Phase 1)
  "react-icons": "^5.3.0",  // Icons: FaPlay, FaPause, etc. (Phase 1)
  "next": "^15.2.0"         // Image optimization (Phase 1)
}
```

---

## Next Steps (Phase 6)

### Phase 6: User Features

- `GET /users/me/liked-tracks` — fetch liked tracks
- `POST /users/me/liked-tracks/:trackId` — like a track
- `DELETE /users/me/liked-tracks/:trackId` — unlike a track
- `GET /users/me/playlists` — fetch user playlists
- `POST /users/me/playlists` — create playlist
- `PUT /users/me/playlists/:id` — update playlist
- `DELETE /users/me/playlists/:id` — delete playlist
- `POST /users/me/playlists/:id/tracks` — add track to playlist
- Heart icon on `TrackInfo` component (like toggle)
- "Add to Playlist" context menu

### Phase 7: Pages

- Home page (featured playlists + new releases grid)
- Search page (with results for tracks, artists, albums)
- Artist page
- Album page
- User Library page

---

**Phase 5 Status**: ✅ MUSIC PLAYER COMPLETE & COMPILED

Next: Phase 6 (User Features — Likes & Playlists) or Phase 7 (Pages)
