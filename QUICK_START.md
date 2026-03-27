# 🚀 Quick Reference - Running the App

## One-Time Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Copy environment config
cp .env.example .env

# 3. Add Spotify credentials to .env
# Get from: https://developer.spotify.com/dashboard
SPOTIFY_CLIENT_ID=your_id_here
SPOTIFY_CLIENT_SECRET=your_secret_here
```

## Start the App (Every Time)

### Terminal 1: Start Docker Database

```bash
docker compose up -d
npm -w packages/backend run test-db  # Verify connection
```

### Terminal 2: Start Backend Server

```bash
npm -w packages/backend start:dev
# ✓ Listening on http://localhost:3001
```

### Terminal 3: Start Frontend Server

```bash
npm -w packages/frontend dev
# ✓ Ready at http://localhost:3000
```

## Test the App

### In Browser

1. Go to **http://localhost:3000**
2. Click **"Login with Spotify"**
3. Login with Spotify account
4. Approve permissions
5. ✅ You should be logged in with user data displayed

### In Terminal (cURL)

```bash
# Health check
curl http://localhost:3001/health

# Get current user (replace TOKEN)
curl -H "Authorization: Bearer TOKEN" http://localhost:3001/auth/me

# Refresh token
curl -X POST -H "Authorization: Bearer TOKEN" http://localhost:3001/auth/refresh
```

## Stop the App

```bash
# Ctrl+C in each terminal
# Then stop Docker:
docker compose down

# Or with -v to delete database:
docker compose down -v
```

## Troubleshooting

| Problem                     | Solution                                                                               |
| --------------------------- | -------------------------------------------------------------------------------------- |
| `docker: command not found` | Install Docker Desktop: https://www.docker.com/products/docker-desktop                 |
| `ECONNREFUSED 5432`         | Start Docker: `docker compose up -d`                                                   |
| `Cannot find module`        | Reinstall: `pnpm install`                                                              |
| `Port 3000 already in use`  | `lsof -i :3000` then `kill -9 <PID>`                                                   |
| OAuth redirect fails        | Check Redirect URI in Spotify Dashboard: `http://localhost:3001/auth/spotify/callback` |

## Current Capabilities (Phase 3)

✅ Spotify OAuth Login  
✅ JWT Authentication  
✅ User Profile (GET /auth/me)  
✅ Token Refresh (POST /auth/refresh)  
✅ Logout (POST /auth/logout)

## Useful Links

- 📖 **Full Testing Guide**: [TESTING_GUIDE.md](./TESTING_GUIDE.md)
- 🗄️ **Database Setup**: [DATABASE_SETUP.md](./DATABASE_SETUP.md)
- 📊 **Phase 2 (Database)**: [PHASE2_COMPLETE.md](./PHASE2_COMPLETE.md)
- 🔐 **Phase 3 (Auth)**: [PHASE3_COMPLETE.md](./PHASE3_COMPLETE.md)

---

**Need more details?** See [TESTING_GUIDE.md](./TESTING_GUIDE.md)
