# 🎧 Spotify Clone - Full-Stack Application

A production-ready Spotify clone built with modern web technologies.

> **⚡ Quick Start?** See [QUICK_START.md](./QUICK_START.md) for a 5-minute setup guide.  
> **🧪 Want to Test?** See [TESTING_GUIDE.md](./TESTING_GUIDE.md) for complete testing instructions.

## 📋 Project Structure

```
spotify_clone/
├── packages/
│   ├── frontend/          # Next.js + React + TypeScript
│   └── backend/           # NestJS + PostgreSQL
├── docker-compose.yml     # Local development database setup
├── pnpm-workspace.yaml    # Monorepo configuration
└── package.json           # Root workspace config
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- pnpm (installed globally: `npm install -g pnpm`)
- Docker & Docker Compose (for local development)
  - **Not installed?** See [DATABASE_SETUP.md](./DATABASE_SETUP.md) for alternatives

### Installation

```bash
# Install all dependencies (frontend + backend)
pnpm install

# Copy environment file
cp .env.example .env

# ⚠️ DATABASE SETUP - Choose one option:
# Option 1: Start Docker services (Recommended)
docker-compose up -d

# Option 2: Skip Docker and use local PostgreSQL
# See DATABASE_SETUP.md for details

# Test database connection
npm -w packages/backend run test-db
```

### Development

```bash
# Start both frontend and backend in watch mode
pnpm dev

# Or run individually:
pnpm -F frontend dev      # Frontend: http://localhost:3000
pnpm -F backend start:dev # Backend: http://localhost:3001
```

## 🧪 Testing & Running the App

**📖 Complete Testing Guide:** See [TESTING_GUIDE.md](./TESTING_GUIDE.md) for:

- Step-by-step setup instructions
- How to run the full application
- Testing Spotify OAuth authentication
- API endpoint testing
- Troubleshooting common issues

**Quick Start to Test:**

```bash
# 1. Start Docker database
docker compose up -d

# 2. Test database connection
npm -w packages/backend run test-db

# 3. Start backend
npm -w packages/backend start:dev

# 4. In another terminal, start frontend
npm -w packages/frontend dev

# 5. Open http://localhost:3000 in browser
# 6. Test login with Spotify OAuth
```

### Building

```bash
# Build all packages
pnpm build

# Build specific package
pnpm -F frontend build
pnpm -F backend build
```

### Testing

```bash
# Run all tests
pnpm test

# Run specific package tests
pnpm -F backend test
pnpm -F backend test:cov
```

## 📦 Tech Stack

### Frontend

- **React 18** - UI library
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **Axios** - HTTP client
- **React Icons** - Icon library

### Backend

- **NestJS 10** - Node.js framework
- **TypeScript** - Type safety
- **PostgreSQL** - Database
- **TypeORM** - ORM
- **Redis** - Caching
- **JWT** - Authentication
- **Passport** - Auth middleware
- **Jest** - Testing

## 🔐 Environment Variables

See `.env.example` for required environment variables:

- `NEXT_PUBLIC_BACKEND_URL` - Backend API URL (frontend)
- `NEXT_PUBLIC_SPOTIFY_CLIENT_ID` - Spotify OAuth client ID
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `JWT_SECRET` - JWT signing secret
- `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET` - Spotify API credentials
- `SPOTIFY_CALLBACK_URL` - Spotify OAuth callback URL

## 📝 Development Phases

### Phase 1: Setup ✅

- Monorepo structure with pnpm workspaces
- Frontend (Next.js) scaffolding
- Backend (NestJS) scaffolding
- Docker Compose (PostgreSQL + Redis)

### Phase 2: Database

- TypeORM entities (User, Playlist, Like)
- Database migrations
- Shared TypeScript types

### Phase 3: Authentication

- Spotify OAuth integration
- JWT token management
- Auth guards and middleware

### Phase 4: Spotify API Integration

- Search functionality
- Artist/Album data fetching
- Redis caching layer

### Phase 5: Music Player

- HTML5 audio player component
- Zustand player state management
- Playback controls (play, pause, skip, volume)

### Phase 6: User Features

- Save likes
- Create playlists
- Manage playlist tracks

### Phase 7: Pages

- Artist pages
- Album pages
- User library

### Phase 8: Navigation

- Sidebar with navigation
- Search interface
- Responsive layout

### Phase 9: Polish

- Dark theme (Spotify aesthetic)
- Loading states & skeleton loaders
- Animations and transitions
- Error handling

### Phase 10: Testing

- Unit tests (Jest)
- Component tests (React Testing Library)
- Integration tests

### Phase 11: Deployment

- Docker containerization
- Vercel deployment (frontend)
- Railway deployment (backend)

### Phase 12: Internationalization

- i18next setup
- Multi-language support (EN, PT, ES, FR)
- Language switcher UI

## 🔥 Commands Reference

```bash
# Formatting & Linting
pnpm format              # Format all code
pnpm format:check        # Check formatting
pnpm lint                # Lint all packages

# Frontend Commands
pnpm -F frontend dev     # Development server
pnpm -F frontend build   # Build for production
pnpm -F frontend start   # Start production server

# Backend Commands
pnpm -F backend start:dev       # Development with watch mode
pnpm -F backend build           # Build for production
pnpm -F backend start:prod      # Start production server
pnpm -F backend test            # Run tests
pnpm -F backend test:cov        # Coverage report
pnpm -F backend lint            # Lint code

# Docker Commands
docker-compose up -d            # Start services (background)
docker-compose down             # Stop services
docker-compose logs -f postgres # View logs
docker-compose ps               # List services
```

## 📚 File Structure

### Frontend

```
packages/frontend/
├── src/
│   ├── app/              # Next.js App Router
│   ├── components/       # React components
│   ├── features/         # Feature-specific logic
│   ├── hooks/            # Custom hooks
│   ├── services/         # API clients
│   ├── store/            # Zustand stores
│   ├── types/            # TypeScript types
│   ├── utils/            # Utilities
│   └── globals.css       # Global styles
├── public/               # Static assets
├── package.json
├── tsconfig.json
└── next.config.js
```

### Backend

```
packages/backend/
├── src/
│   ├── modules/          # Feature modules
│   ├── common/           # Guards, interceptors, filters
│   ├── config/           # Configuration
│   ├── database/         # Entities, migrations
│   ├── app.module.ts
│   ├── app.controller.ts
│   ├── app.service.ts
│   └── main.ts
├── test/                 # Test files
├── package.json
├── tsconfig.json
└── nest-cli.json
```

## 🧪 Testing Strategy

- **Unit Tests**: Services, utilities
- **Component Tests**: React components (React Testing Library)
- **Integration Tests**: API endpoints, database operations
- **E2E Tests**: Critical user flows

## 🚢 Deployment

### Frontend (Vercel)

```bash
# Auto-deploying via GitHub
# Connect repo to Vercel dashboard
# Set environment variables in Vercel
# Push to main branch → auto-deploys
```

### Backend (Railway)

```bash
# Connect GitHub repo to Railway
# Add PostgreSQL plugin
# Set environment variables
# Auto-deploys on push to main
```

## 📞 Support & Documentation

- Backend API docs: `/api/docs` (when Swagger is added)
- Frontend components: See `packages/frontend/README.md`
- Backend modules: See `packages/backend/README.md`

## 📄 License

MIT

---

**Status**: Under development (Phase 1 complete, Phase 2 in progress)

**Last Updated**: March 2026
