#!/bin/bash

# Quick setup script for database connection testing

echo "🚀 Spotify Clone - Database Setup & Connection Test"
echo "=================================================="
echo ""

# Check for Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed"
    echo ""
    echo "Install Docker:"
    echo "  macOS (Homebrew): brew install --cask docker"
    echo "  Or download: https://www.docker.com/products/docker-desktop"
    echo ""
    exit 1
fi

echo "✅ Docker found"

# Check for docker compose
if ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose is not installed"
    exit 1
fi

echo "✅ Docker Compose found"
echo ""

# Start containers
echo "🐳 Starting Docker containers..."
docker compose up -d

# Wait for services to be healthy
echo "⏳ Waiting for services to be ready..."
sleep 5

# Check postgres
echo ""
echo "🔍 Checking PostgreSQL..."
if docker compose ps | grep -q "postgres.*Up"; then
    echo "✅ PostgreSQL is running"
else
    echo "❌ PostgreSQL failed to start"
    docker compose logs postgres
    exit 1
fi

# Check redis
echo "🔍 Checking Redis..."
if docker compose ps | grep -q "redis.*Up"; then
    echo "✅ Redis is running"
else
    echo "❌ Redis failed to start"
    docker compose logs redis
    exit 1
fi

echo ""
echo "🧪 Testing database connection..."
cd packages/backend

# Create .env if it doesn't exist
if [ ! -f "../../.env" ]; then
    echo "📝 Creating .env file..."
    cp ../../.env.example ../../.env
    sed -i '' 's/NODE_ENV=development/NODE_ENV=development/' ../../.env
fi

# Run the test
npm run test-db

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 All systems ready!"
    echo ""
    echo "Next steps:"
    echo "  1. Start backend: npm -w packages/backend start:dev"
    echo "  2. Start frontend: npm -w packages/frontend dev"
    echo "  3. Access frontend: http://localhost:3000"
    echo "  4. Backend API: http://localhost:3001"
else
    echo ""
    echo "⚠️  Database connection test failed"
    echo "See DATABASE_SETUP.md for troubleshooting"
fi
