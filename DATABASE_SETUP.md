# Database Connection Setup Guide

## Current Status

❌ **PostgreSQL is not running** - Connection refused on localhost:5432

## Error Details

```
ECONNREFUSED: connect ECONNREFUSED 127.0.0.1:5432
```

This means the database is not accessible at the connection string: `postgresql://spotify_user:spotify_password@localhost:5432/spotify_clone`

---

## Solution Options

### Option 1: Install Docker & Docker Compose (Recommended)

This is the easiest path to get everything running quickly.

#### macOS with Homebrew:

```bash
# Install Docker Desktop (includes docker compose)
brew install --cask docker

# Start Docker from Applications or via:
open /Applications/Docker.app

# Verify installation
docker --version
docker compose --version
```

#### Then start the services:

```bash
cd /Users/augustogaluppo/development/portifolio-projects/spotify_clone

# Start PostgreSQL and Redis in background
docker compose up -d

# Verify containers are running
docker compose ps

# Test database
npm -w packages/backend run test-db
```

---

### Option 2: Install PostgreSQL Locally (macOS)

If you prefer a local installation without Docker:

#### Using Homebrew:

```bash
# Install PostgreSQL
brew install postgresql@16

# Start PostgreSQL service
brew services start postgresql@16

# Verify it's running
psql --version
```

#### Create the database and user:

```bash
# Connect to PostgreSQL
psql postgres

# Run these SQL commands:
CREATE USER spotify_user WITH PASSWORD 'spotify_password';
CREATE DATABASE spotify_clone OWNER spotify_user;
ALTER USER spotify_user CREATEDB;
\q
```

#### Update .env for local PostgreSQL:

```env
DATABASE_URL=postgresql://spotify_user:spotify_password@localhost:5432/spotify_clone
```

#### Then test:

```bash
npm -w packages/backend run test-db
```

---

### Option 3: Use a Remote PostgreSQL Service

Services like:

- **Prisma Data Platform** (free tier)
- **AWS RDS** (free tier available)
- **Neon** (PostgreSQL serverless)
- **Render** (free PostgreSQL)

1. Create a database and get the connection string
2. Update `.env`:
   ```env
   DATABASE_URL=<your-remote-connection-string>
   ```
3. Test connection:
   ```bash
   npm -w packages/backend run test-db
   ```

---

## Testing the Connection

Once you have PostgreSQL running:

```bash
# From project root
npm -w packages/backend run test-db
```

### Expected Success Output:

```
🧪 Testing database connection...

📦 Initializing database connection...
✅ Database connection successful!

🔍 Checking tables...
  Users: 0
  Playlists: 0
  Likes: 0

📋 Database schema info:
  ✓ users
  ✓ playlists
  ✓ likes

✨ All checks passed! Database is ready.
```

---

## What Happens After Connection Test Passes

Once the database is connected, you can:

1. **Create database migrations** (TypeORM):

   ```bash
   npm -w packages/backend run typeorm:migration:generate
   ```

2. **Start the backend dev server**:

   ```bash
   npm -w packages/backend start:dev
   ```

3. **Test API endpoints**:
   ```bash
   curl http://localhost:3001/health
   curl http://localhost:3001
   ```

---

## Troubleshooting

### "docker: command not found"

- Install Docker Desktop for macOS from: https://www.docker.com/products/docker-desktop
- Or use Homebrew: `brew install --cask docker`

### "PostgreSQL connection refused"

- Verify PostgreSQL is running: `psql --version` and `psql postgres`
- Check database URL format: `postgresql://user:password@host:port/database`
- Ensure port 5432 is not blocked by firewall

### "Database already exists"

- Drop and recreate: `dropdb spotify_clone` then run again

### Port 5432 already in use

- Check what's using it: `lsof -i :5432`
- Kill process: `kill -9 <PID>`

---

## Next Steps After Database is Ready

- [ ] Confirm database connection test passes
- [ ] Create and run migrations
- [ ] Start backend with `npm -w packages/backend start:dev`
- [ ] Proceed to Phase 3: Authentication (JWT + Spotify OAuth)
