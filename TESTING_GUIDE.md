# Testing Guide - Spotify Clone

This guide shows you how to set up, run, and test the Spotify Clone application.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Environment Setup](#environment-setup)
4. [Running the App](#running-the-app)
5. [Testing Authentication](#testing-authentication)
6. [API Testing](#api-testing)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Make sure you have:

- **Node.js 18+** - [Download](https://nodejs.org/)
- **pnpm** - Install globally: `npm install -g pnpm`
- **Docker & Docker Compose** - [Download Docker Desktop](https://www.docker.com/products/docker-desktop)
- **Git** - For version control

Verify installation:

```bash
node --version      # Should be v18+
pnpm --version      # Should be v8+
docker --version    # Should be Docker 24+
```

---

## Installation

### 1. Clone & Install Dependencies

```bash
# Navigate to project
cd ~/development/portifolio-projects/spotify_clone

# Install all dependencies (frontend + backend)
pnpm install

# Verify installation
pnpm list
```

### 2. Create Environment File

```bash
# Copy example env file
cp .env.example .env

# Edit .env with your settings (see next section)
nano .env
```

---

## Environment Setup

### 1. Get Spotify API Credentials

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Login or create an account
3. Create a new Application
4. Accept the terms and create
5. Copy **Client ID** and **Client Secret**
6. Click "Edit Settings"
7. Add Redirect URI: `http://localhost:3001/auth/spotify/callback`

### 2. Configure `.env` File

```env
# Frontend (public variables)
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
NEXT_PUBLIC_SPOTIFY_CLIENT_ID=your_spotify_client_id_here

# Backend - General
NODE_ENV=development
PORT=3001

# Backend - Database
DATABASE_URL=postgresql://spotify_user:spotify_password@localhost:5432/spotify_clone
REDIS_URL=redis://localhost:6379

# Backend - Spotify OAuth
SPOTIFY_CLIENT_ID=your_spotify_client_id_here
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret_here
SPOTIFY_CALLBACK_URL=http://localhost:3001/auth/spotify/callback

# Backend - JWT (generate random strings - min 32 chars)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-minimum-32-characters-long
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production-minimum-32-characters-long

# Backend - URLs
FRONTEND_URL=http://localhost:3000
API_URL=http://localhost:3001
```

**Generate secure random secrets:**

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Running the App

### Step 1: Start Database Services

```bash
# Start PostgreSQL and Redis with Docker
docker compose up -d

# Verify containers are running
docker compose ps

# Expected output should show:
# - spotify-postgres (Up)
# - spotify-redis (Up)
```

### Step 2: Test Database Connection

```bash
# Test if PostgreSQL is accessible
npm -w packages/backend run test-db

# Expected output:
# ✅ Database connection successful!
# 🔍 Checking tables...
# ✨ All checks passed! Database is ready.
```

### Step 3: Start Backend Server

```bash
# In one terminal, start backend in watch mode
npm -w packages/backend start:dev

# Expected output:
# [Nest] 12345 - 03/27/2026, 1:00:00 PM     LOG [NestFactory] Starting Nest application...
# [Nest] 12345 - 03/27/2026, 1:00:00 PM     LOG [InstanceLoader] TypeOrmModule dependencies initialized
# ... (more logs)
# [Nest] 12345 - 03/27/2026, 1:00:00 PM     LOG [NestFactory] Nest application successfully started on port 3001
```

### Step 4: Start Frontend Server

```bash
# In a separate terminal, start frontend
npm -w packages/frontend dev

# Expected output:
# ▲ Next.js 15.0.0
# - Local:        http://localhost:3000
# - Environments: .env.local
#
# ✓ Ready in 3.2s
```

### Step 5: Open in Browser

```
Frontend:  http://localhost:3000
Backend:   http://localhost:3001
```

---

## Testing Authentication

### Test 1: Health Check

```bash
# Test basic backend connectivity
curl http://localhost:3001/health

# Expected response:
# {"status":"ok"}
```

### Test 2: Start Spotify OAuth Login

```bash
# 1. Open browser to frontend
https://localhost:3000

# 2. Look for "Login with Spotify" button
# 3. Click it
# 4. You'll be redirected to Spotify login page
# 5. Login with your Spotify account
# 6. Approve permissions
# 7. You'll be redirected back with JWT tokens
```

### Test 3: Check User Profile After Login

```bash
# Get JWT token from redirect URL or browser localStorage
# Then call:
curl -H "Authorization: Bearer <your-jwt-token>" \
  http://localhost:3001/auth/me

# Expected response:
# {
#   "id": "uuid-here",
#   "spotifyId": "spotify-id",
#   "email": "your@email.com",
#   "displayName": "Your Name",
#   "profileImage": "https://...",
#   "createdAt": "2026-03-27T...",
#   "updatedAt": "2026-03-27T..."
# }
```

### Test 4: Refresh Token

```bash
# Get new access token using refresh token
curl -X POST \
  -H "Authorization: Bearer <your-jwt-token>" \
  http://localhost:3001/auth/refresh

# Expected response:
# {
#   "accessToken": "new-jwt-token",
#   "refreshToken": "new-refresh-token"
# }
```

### Test 5: Logout

```bash
curl -X POST \
  -H "Authorization: Bearer <your-jwt-token>" \
  http://localhost:3001/auth/logout

# Expected response:
# {
#   "message": "Logged out successfully"
# }
```

---

## API Testing

### Using cURL

**Test without authentication (should fail):**

```bash
curl http://localhost:3001/auth/me
# Expected: 401 Unauthorized
```

**Test with authentication (should succeed):**

```bash
curl -H "Authorization: Bearer <token>" http://localhost:3001/auth/me
# Expected: 200 OK + User data
```

### Using Postman

1. Download [Postman](https://www.postman.com/downloads/)
2. Create new Request
3. Set URL: `http://localhost:3001/auth/me`
4. Add Header: `Authorization: Bearer <your-token>`
5. Click Send

### Using REST Client Extension (VS Code)

Create `api.http` file:

```http
### Test Health
GET http://localhost:3001/health

### Test Get Current User (replace token)
GET http://localhost:3001/auth/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

### Test Refresh Token
POST http://localhost:3001/auth/refresh
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

### Test Logout
POST http://localhost:3001/auth/logout
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Then right-click and select "Send Request"

---

## Stopping the App

### Stop Backend

In terminal running backend: `Ctrl + C`

### Stop Frontend

In terminal running frontend: `Ctrl + C`

### Stop Docker Services

```bash
docker compose down

# Or to also remove volumes (database data):
docker compose down -v
```

---

## Troubleshooting

### Issue: Docker containers won't start

**Error:** `docker: command not found`

**Solution:**

- Install Docker Desktop: https://www.docker.com/products/docker-desktop
- Or use local PostgreSQL: See [DATABASE_SETUP.md](./DATABASE_SETUP.md)

---

### Issue: Database connection fails

**Error:** `ECONNREFUSED 127.0.0.1:5432`

**Solution:**

1. Check Docker containers: `docker compose ps`
2. If not running: `docker compose up -d`
3. Wait 5 seconds for PostgreSQL to initialize
4. Run test again: `npm -w packages/backend run test-db`

---

### Issue: Backend won't start

**Error:** `Cannot find module 'typeorm'`

**Solution:**

```bash
# Reinstall dependencies
pnpm install

# Then try again
npm -w packages/backend start:dev
```

---

### Issue: Frontend won't start

**Error:** `Port 3000 already in use`

**Solution:**

```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Then restart frontend
npm -w packages/frontend dev
```

---

### Issue: JWT token expired

**Error:** `401 Unauthorized - token expired`

**Solution:**

- Refresh token: `POST /auth/refresh`
- Or login again via Spotify OAuth

---

### Issue: Spotify OAuth redirect fails

**Error:** `redirect_uri_mismatch`

**Solution:**

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Open your application
3. Click "Edit Settings"
4. Ensure Redirect URI is: `http://localhost:3001/auth/spotify/callback`
5. Save and wait 5 minutes for changes to propagate

---

### Issue: Can't access localhost:3000 or :3001

**Error:** `ERR_CONNECTION_REFUSED`

**Solution:**

1. Check services are running:

   ```bash
   # Backend
   netlstat -an | grep 3001

   # Frontend
   netlstat -an | grep 3000
   ```

2. If not listening, restart the service
3. Try `http://127.0.0.1:3000` instead of `localhost:3000`

---

## Monitoring Logs

### Backend Logs (currently running)

```bash
# Watch backend output
npm -w packages/backend start:dev
# Logs appear in this terminal
```

### Docker Logs

```bash
# View PostgreSQL logs
docker compose logs postgres

# View Redis logs
docker compose logs redis

# Follow logs in real-time
docker compose logs -f
```

### Browser Console Logs

1. Open Frontend: http://localhost:3000
2. Press `F12` to open Developer Tools
3. Go to "Console" tab
4. Check for errors/warnings

---

## Performance Testing

### Check Frontend Build Size

```bash
npm -w packages/frontend run build
# Check `.next/static` folder size
du -sh packages/frontend/.next/static
```

### Check Backend Build Size

```bash
npm -w packages/backend run build
# Check `dist` folder size
du -sh packages/backend/dist
```

### Monitor Memory Usage

```bash
# Backend memory usage
ps aux | grep node

# Or use top
top
# Then press 'o' and enter 'node' to filter
```

---

## What To Test Now (Phase 3)

✅ **Database Connection**

- Run: `npm -w packages/backend run test-db`
- Should see tables: users, playlists, likes

✅ **Backend Health**

- Run: `curl http://localhost:3001/health`
- Should return: `{"status":"ok"}`

✅ **Spotify OAuth Login**

- Click "Login with Spotify" button
- Should redirect to Spotify login
- After login, should redirect back with tokens

✅ **JWT Token Validation**

- Get token from login
- Test: `GET /auth/me` with token
- Should return current user

✅ **Frontend & Backend Integration**

- Frontend connects to backend at http://localhost:3001
- CORS requests work correctly
- User data displays after login

---

## Next: Phase 4 Testing

When Phase 4 (Playlist Management) is implemented, test:

- Create playlist: `POST /playlists`
- Get playlists: `GET /playlists`
- Update playlist: `PUT /playlists/:id`
- Delete playlist: `DELETE /playlists/:id`
- Add track: `POST /playlists/:id/tracks`

---

## Getting Help

**Debug Mode:**

```bash
# Backend with debug output
DEBUG=* npm -w packages/backend start:dev

# Frontend with verbose output
npm -w packages/frontend dev -- --experimental-app-route
```

**Check Configuration:**

```bash
# Verify .env is loaded
npm -w packages/backend start:dev 2>&1 | grep "DATABASE_URL"
```

**See Current Branches & Status:**

```bash
git status
git log --oneline -5
```

---

**Happy Testing! 🚀**
