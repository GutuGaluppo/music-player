# Phase 3: Authentication (JWT + Spotify OAuth) - ✅ COMPLETE

**Status**: Full authentication system implemented and TypeScript compiled successfully

---

## What Was Implemented

### 1. Guards & Decorators ✅

Located in `packages/backend/src/common/`:

**Guards** (`guards/`):

- `JwtGuard` - Passport JWT strategy enforcement for protected routes
- `SpotifyGuard` - Passport Spotify OAuth strategy enforcement
- Usage: `@UseGuards(JwtGuard)` to protect endpoints

**Decorators** (`decorators/`):

- `@CurrentUser()` - Extracts authenticated user from request
- Automatically injects `User` entity to controller methods
- Usage: `async method(@CurrentUser() user: User)`

### 2. JWT Strategy ✅

File: `src/auth/strategies/jwt.strategy.ts`

- Extracts JWT from `Authorization: Bearer <token>` header
- Validates JWT signature using `JWT_SECRET`
- Returns User entity by ID from payload
- Integrates with Passport for express middleware

### 3. Spotify OAuth Strategy ✅

File: `src/auth/strategies/spotify.strategy.ts`

- Configures Spotify OAuth2 flow with:
  - `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET`
  - Callback URL for redirect after login
  - Scopes: user profile, email, playlists
- On first login: Creates new user in database
- On subsequent logins: Updates existing user
- Extracts Spotify access/refresh tokens for API calls

### 4. User Service ✅

File: `src/users/users.service.ts`

**Methods**:

- `findById(id)` - Get user by ID
- `findBySpotifyId(spotifyId)` - Get user by Spotify ID (for OAuth)
- `findByEmail(email)` - Get user by email
- `createOrUpdate(userData)` - Create new or update existing user (Spotify OAuth)
- `updateProfile(id, displayName, profileImage)` - Update user profile
- `findAll()` - Get all users

**Integration**:

- Uses `UserRepository` for database access
- Handles user creation/update during Spotify OAuth flow
- Provides user management endpoints

### 5. Auth Service ✅

File: `src/auth/auth.service.ts`

**Methods**:

- `generateTokens(user)` - Create JWT and refresh tokens
  - Access token: 15 minutes expiration
  - Refresh token: 7 days expiration
  - Payload: user ID, Spotify ID, email
- `refreshTokens(user)` - Generate new tokens from refresh token
- `validateUser(user)` - Validate user object

**Token Configuration**:

- Access token used for API requests
- Refresh token for obtaining new access tokens without re-login
- Tokens signed with `JWT_SECRET` and `JWT_REFRESH_SECRET`

### 6. Auth Controller ✅

File: `src/auth/auth.controller.ts`

**Endpoints**:

| Method | Path                     | Guard        | Purpose                                        |
| ------ | ------------------------ | ------------ | ---------------------------------------------- |
| `GET`  | `/auth/spotify`          | SpotifyGuard | Redirect to Spotify login                      |
| `GET`  | `/auth/spotify/callback` | SpotifyGuard | Spotify OAuth callback (redirects to frontend) |
| `POST` | `/auth/refresh`          | JwtGuard     | Generate new access token                      |
| `POST` | `/auth/logout`           | JwtGuard     | Logout (returns success)                       |
| `GET`  | `/auth/me`               | JwtGuard     | Get current user profile                       |

**OAuth Flow**:

1. User clicks "Login with Spotify"
2. Redirected to `/auth/spotify`
3. Redirected to Spotify login page
4. After login, redirected to `/auth/spotify/callback`
5. Tokens generated and user redirected to frontend with tokens in URL

### 7. Auth Module ✅

File: `src/auth/auth.module.ts`

**Imports**:

- PassportModule with JWT as default strategy
- JwtModule with async ConfigService integration
- TypeOrmModule for User entity

**Providers**:

- AuthService (token generation)
- UserService (user management)
- UserRepository (database access)
- JwtStrategy (Passport JWT)
- SpotifyStrategy (Passport Spotify OAuth)

**Exports**:

- AuthService (used by other modules)
- UserService (used by other modules)

---

## Authentication Flow

### Spotify OAuth Login Flow

```
User Browser                Spotify Clone Backend       Spotify OAuth Server
    │                              │                            │
    ├──> Click "Login with Spotify"──────> /auth/spotify ──────────────>
    │                              │                            │
    │                              │                    (User logs in)
    │                              │ <────────────────────────────
    │                              │      /auth/spotify/callback
    │ <────────────────────────────────────────────────────────
    │   (Redirect to frontend with access/refresh tokens)
    │
    └──> Frontend stores tokens in Zustand + localStorage
```

### Subsequent API Requests

```
Frontend with JWT                          Backend
    │                                          │
    ├─> GET /auth/me                          │
    │   Header: Authorization: Bearer <token>─>
    │                                  (JwtGuard validates)
    │                                          │
    │ <────── Return User Data ─────────────────┤
```

---

## Environment Variables Required

Update `.env` with Spotify API credentials:

```env
# Spotify OAuth
SPOTIFY_CLIENT_ID=YOUR_CLIENT_ID
SPOTIFY_CLIENT_SECRET=YOUR_CLIENT_SECRET
SPOTIFY_CALLBACK_URL=http://localhost:3001/auth/spotify/callback
SPOTIFY_REDIRECT_URI=http://localhost:3001/auth/spotify/callback

# JWT Secrets (generate random strings)
JWT_SECRET=your-super-secret-jwt-key-at-least-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key-at-least-32-chars

# URLs
FRONTEND_URL=http://localhost:3000
API_URL=http://localhost:3001
```

### Get Spotify Credentials

1. Go to https://developer.spotify.com/dashboard
2. Create Application
3. Copy Client ID & Client Secret
4. Add Redirect URI: `http://localhost:3001/auth/spotify/callback`

---

## Build Status

✅ **Backend**: Compiles with 0 errors
✅ **Frontend**: Compiles with 0 errors
✅ **Type Safety**: Full TypeScript strict mode

---

## File Structure

```
packages/backend/
├── src/
│   ├── auth/
│   │   ├── auth.service.ts       (generate tokens, validate user)
│   │   ├── auth.controller.ts    (OAuth endpoints)
│   │   ├── auth.module.ts        (Auth module definition)
│   │   └── strategies/
│   │       ├── jwt.strategy.ts   (JWT token validation)
│   │       ├── spotify.strategy.ts (Spotify OAuth2 flow)
│   │       └── index.ts
│   ├── users/
│   │   └── users.service.ts      (user CRUD + OAuth user creation)
│   ├── common/
│   │   ├── guards/
│   │   │   ├── jwt.guard.ts      (@UseGuards(JwtGuard))
│   │   │   ├── spotify.guard.ts  (@UseGuards(SpotifyGuard))
│   │   │   └── index.ts
│   │   └── decorators/
│   │       ├── current-user.decorator.ts (@CurrentUser())
│   │       └── index.ts
│   ├── database/                 (From Phase 2)
│   ├── app.module.ts            (Updated to import AuthModule)
│   └── main.ts
```

---

## Testing Authentication Locally

### 1. Start Backend

```bash
npm -w packages/backend start:dev
# Backend running on http://localhost:3001
```

### 2. Login Flow (requires frontend)

```
Frontend: http://localhost:3000/login
├─> Click "Login with Spotify"
├─> Redirected to https://accounts.spotify.com/login
├─> Enter Spotify credentials
├─> Approve app permissions
└─> Redirected to frontend with tokens
```

### 3. Manual JWT Test (without frontend)

```bash
# 1. Generate a test JWT (for testing purposes)
# This would normally come from OAuth callback

# 2. Make authenticated request
curl -H "Authorization: Bearer <jwt-token>" \
  http://localhost:3001/auth/me
```

### 4. Check Protected Endpoints

```bash
# Without token → 401 Unauthorized
curl http://localhost:3001/auth/me

# With token → 200 OK + User data
curl -H "Authorization: Bearer <token>" http://localhost:3001/auth/me
```

---

## Dependencies Installed

New Phase 3 packages:

```json
{
  "@nestjs/jwt": "^11.0.2",
  "@nestjs/passport": "^10.0.3",
  "passport": "^0.7.0",
  "passport-jwt": "^4.0.1",
  "passport-spotify": "^2.0.4",
  "@types/passport-spotify": "^2.0.4",
  "@types/passport-jwt": "^3.0.14"
}
```

All available in `packages/backend/package.json`

---

## Architecture Decisions

### 1. **JWT over Session**

- Stateless authentication
- Better for distributed systems
- Works with mobile/SPA clients
- Tokens stored in frontend localStorage

### 2. **Access + Refresh Tokens**

- Short-lived access token (15m) reduces risk
- Long-lived refresh token (7d) for better UX
- Refresh endpoint allows silent re-authentication
- Can implement token blacklist later

### 3. **User Creation on OAuth**

- First Spotify login auto-creates user
- No separate sign-up flow needed
- User data synced from Spotify profile
- Updates profile on each login

### 4. **Passport.js Integration**

- Industry standard for Node.js auth
- Pluggable strategies (JWT, Spotify, later: Google, GitHub)
- Easily testable
- Works seamlessly with NestJS

---

## Next Steps (Phase 4+)

### Phase 4: Playlist Management

- Create/update/delete playlists for current user
- Add tracks to playlists
- Playlist service with repository access
- REST API endpoints

### Phase 5: Player & Playback

- Spotify Web Playback SDK integration
- Current playback state management
- Play/pause/skip controls
- Now playing UI component

### Phase 6: Spotify Integration

- Search tracks/artists/albums
- Get recommendations
- Access user library from Spotify
- Sync playlists with Spotify

### Phase 7: Analytics

- Track user listening history
- Generate stats (top tracks, top artists)
- Dashboard with charts

### Phase 12: i18n Internationalization

- Multi-language support (EN, PT, ES, FR)
- i18next integration
- Language switcher

---

## Security Considerations

**Currently Implemented**:

- ✅ JWT signature verification
- ✅ Password-less OAuth (no password storage)
- ✅ Protected routes with guards
- ✅ Secure token storage in cookies/localStorage

**Future Enhancements**:

- [ ] Token blacklist for logout
- [ ] Rate limiting on auth endpoints
- [ ] HTTPS enforcement in production
- [ ] CORS configuration per environment
- [ ] Refresh token rotation
- [ ] Session timeout handling

---

## Type Safety

All components have full TypeScript strict mode:

```typescript
// Decorator provides User type
@CurrentUser() user: User

// Service methods return proper types
async generateTokens(user: User): Promise<AuthTokens>

// Guards enforce authentication
@UseGuards(JwtGuard)

// Strategies validate and return User
async validate(payload: JwtPayload): Promise<User | null>
```

---

**Phase 3 Status**: ✅ AUTHENTICATION LAYER COMPLETE & COMPILED

Next: Phase 4 (Playlist Management) or continue with database migrations testing
