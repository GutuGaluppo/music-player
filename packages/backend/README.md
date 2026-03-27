# Backend

This is the backend API for the Spotify clone built with NestJS, TypeScript, and PostgreSQL.

## Structure

- `src/modules/` - Feature modules (auth, users, playlists, etc.)
- `src/common/` - Shared guards, interceptors, filters, decorators
- `src/config/` - Configuration files
- `src/database/` - TypeORM entities and migrations

## Getting Started

```bash
# Install dependencies
pnpm install

# Setup environment
cp .env.example .env

# Start development server
pnpm start:dev
```

The API will be available at `http://localhost:3001`.

## Technologies

- **NestJS** - Node.js framework
- **TypeScript** - Type safety
- **TypeORM** - ORM for PostgreSQL
- **PostgreSQL** - Database
- **Redis** - Caching
- **JWT** - Authentication
