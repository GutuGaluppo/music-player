# Phase 6: User Features (Likes & Playlists) - ✅ COMPLETE

**Status**: Full CRUD for likes and playlists implemented across backend and frontend. TypeScript compiled successfully on both packages.

---

## What Was Implemented

### Backend

#### LikesModule ✅

Files: `packages/backend/src/likes/`

**LikesService** (`likes.service.ts`):

| Method | Behavior |
|---|---|
| `getLikedTrackIds(userId)` | Returns array of Spotify track IDs liked by the user |
| `getLikes(userId)` | Returns full Like entities (with timestamps) |
| `isLiked(userId, trackId)` | Returns boolean |
| `like(userId, trackId)` | Creates Like, throws `ConflictException` if already liked |
| `unlike(userId, trackId)` | Deletes Like, throws `NotFoundException` if not found |

**LikesController** (`likes.controller.ts`) — all routes require `JwtGuard`:

| Method | Path | Response |
|---|---|---|
| `GET` | `/likes` | `string[]` — liked track IDs |
| `GET` | `/likes/:trackId` | `{ liked: boolean }` |
| `POST` | `/likes/:trackId` | `Like` entity — 201 |
| `DELETE` | `/likes/:trackId` | 204 No Content |

---

#### PlaylistsModule ✅

Files: `packages/backend/src/playlists/`

**DTOs** (`dto/`):
- `CreatePlaylistDto` — `name` (required, max 100), `description` (optional, max 300), `isPublic` (optional, default `false`)
- `UpdatePlaylistDto` — all fields optional

**PlaylistsService** (`playlists.service.ts`):

| Method | Behavior |
|---|---|
| `getUserPlaylists(userId)` | All playlists owned by user |
| `getPlaylist(id, userId)` | Single playlist — respects visibility (`isPublic` or owner) |
| `create(userId, dto)` | New playlist with empty `spotifyTrackIds` array |
| `update(id, userId, dto)` | Updates name/description/isPublic — enforces ownership |
| `delete(id, userId)` | Deletes playlist — enforces ownership |
| `addTrack(id, userId, trackId)` | Appends track ID if not already in list |
| `removeTrack(id, userId, trackId)` | Removes track ID from list |

All write operations throw `ForbiddenException` when a user tries to modify another user's playlist.

**PlaylistsController** (`playlists.controller.ts`) — all routes require `JwtGuard`:

| Method | Path | Response |
|---|---|---|
| `GET` | `/playlists` | `Playlist[]` |
| `GET` | `/playlists/:id` | `Playlist` |
| `POST` | `/playlists` | `Playlist` — 201 |
| `PUT` | `/playlists/:id` | `Playlist` |
| `DELETE` | `/playlists/:id` | 204 No Content |
| `POST` | `/playlists/:id/tracks/:trackId` | `Playlist` (updated) |
| `DELETE` | `/playlists/:id/tracks/:trackId` | `Playlist` (updated) |

---

### Frontend

#### likesStore ✅

File: `packages/frontend/src/store/likesStore.ts`

- `likedTrackIds: Record<string, true>` — O(1) lookup map
- `loadLikes()` — loads once from API, idempotent (guarded by `isLoaded` flag)
- `like(trackId)` / `unlike(trackId)` — **optimistic updates** with automatic revert on API failure
- `toggleLike(trackId)` — convenience method used by `LikeButton`
- `isLiked(trackId)` — instant boolean lookup
- Not persisted — loaded fresh from API on each session

#### playlistsStore ✅

File: `packages/frontend/src/store/playlistsStore.ts`

- `playlists: IPlaylist[]` — user's playlists array
- `loadPlaylists()` — loads once, idempotent
- `createPlaylist(name, description?, isPublic?)` — creates and prepends to local list
- `updatePlaylist(id, data)` — updates in-place after API confirmation
- `deletePlaylist(id)` — removes from local list after API confirmation
- `addTrack(playlistId, trackId)` / `removeTrack(playlistId, trackId)` — syncs updated playlist from API response

#### LikeButton ✅

File: `packages/frontend/src/components/player/LikeButton.tsx`

- Hidden when user is not authenticated
- Loads likes on first render (via `loadLikes` effect)
- Filled green heart (`FaHeart`) when liked, outline grey (`FaRegHeart`) when not
- Turns Spotify green on hover when liked; turns white on hover when not liked
- `e.stopPropagation()` prevents click from bubbling to parent elements

#### TrackInfo (updated) ✅

File: `packages/frontend/src/components/player/TrackInfo.tsx`

- `LikeButton` added to the right of track name/artist
- Track info area given `flex-1` to prevent overflow

#### api.ts (updated) ✅

File: `packages/frontend/src/services/api.ts`

New typed helpers:
- `likesApi` — `getLikedTrackIds`, `isLiked`, `like`, `unlike`
- `playlistsApi` — `getPlaylists`, `getPlaylist`, `create`, `update`, `delete`, `addTrack`, `removeTrack`

---

## Security

- All endpoints require valid JWT (`JwtGuard`)
- Playlist ownership enforced in service layer: `403 Forbidden` if `playlist.userId !== user.id`
- Private playlists (`isPublic: false`) return `403` when accessed by non-owners
- Likes are user-scoped by design — no cross-user access

---

## Build Status

✅ **Backend**: Compiles with 0 errors (`tsc --noEmit`)
✅ **Frontend**: Compiles with 0 errors (`tsc --noEmit`)
✅ **Optimistic Updates**: Like toggle is instant in UI, rolls back silently on API failure

---

## File Structure

```
packages/backend/src/
├── likes/
│   ├── likes.service.ts        (business logic + error handling)
│   ├── likes.controller.ts     (4 REST endpoints)
│   └── likes.module.ts
├── playlists/
│   ├── dto/
│   │   ├── create-playlist.dto.ts
│   │   └── update-playlist.dto.ts
│   ├── playlists.service.ts    (CRUD + ownership checks)
│   ├── playlists.controller.ts (7 REST endpoints)
│   └── playlists.module.ts
└── app.module.ts               (updated: LikesModule + PlaylistsModule)

packages/frontend/src/
├── store/
│   ├── likesStore.ts           (optimistic like/unlike, O(1) lookup map)
│   └── playlistsStore.ts       (CRUD with local state sync)
├── services/
│   └── api.ts                  (updated: likesApi + playlistsApi helpers)
└── components/player/
    ├── LikeButton.tsx           (heart toggle, auth-aware)
    └── TrackInfo.tsx            (updated: LikeButton added)
```

---

## Testing

```bash
TOKEN="<jwt-from-oauth>"

# Like a track
curl -X POST -H "Authorization: Bearer $TOKEN" \
  http://localhost:3001/likes/4uLU6hMCjMI75M1A2tKUQC

# Get liked track IDs
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3001/likes

# Unlike
curl -X DELETE -H "Authorization: Bearer $TOKEN" \
  http://localhost:3001/likes/4uLU6hMCjMI75M1A2tKUQC

# Create a playlist
curl -X POST -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"My Playlist","description":"Phase 6 test","isPublic":false}' \
  http://localhost:3001/playlists

# Add track to playlist
curl -X POST -H "Authorization: Bearer $TOKEN" \
  http://localhost:3001/playlists/<playlist-id>/tracks/4uLU6hMCjMI75M1A2tKUQC

# Get user playlists
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3001/playlists
```

---

## Architecture Decisions

### 1. Optimistic Updates for Likes

- The heart toggle feels instant — no loading spinner
- On API failure, the UI silently reverts to the previous state
- Matches Spotify's own UX behavior

### 2. Record<string, true> for Liked Track IDs

- `likedTrackIds[trackId] === true` is O(1) vs `array.includes()` O(n)
- Relevant when a user has hundreds of liked tracks
- Serializable (plain object) — could be persisted if needed

### 3. Ownership Check in Service Layer (not Controller)

- `ForbiddenException` is thrown in the service, not the controller
- Services remain the single source of truth for business rules
- Controller stays thin — just maps HTTP verbs to service calls

---

## Next Steps (Phase 7)

### Phase 7: Pages

- **Home page**: featured playlists grid + new releases carousel
- **Search page**: search bar + results by track, artist, album
- **Artist page**: header, top tracks, discography
- **Album page**: track listing with play buttons
- **Library page**: user's liked songs + playlists

---

**Phase 6 Status**: ✅ USER FEATURES (LIKES & PLAYLISTS) COMPLETE

Next: Phase 7 (Pages)
