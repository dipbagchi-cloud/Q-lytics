#!/bin/sh
set -e

echo "🚀 Starting Tableau Replica API..."

# Install dependencies if missing (or update)
echo "📦 Installing dependencies..."
npm install

# Generate Prisma Client
echo "🧬 Generating Prisma Client..."
npx prisma generate

# Wait for Postgres
echo "⏳ Waiting for Postgres..."
/app/docker/wait-for-it.sh postgres:5432 --timeout=60 --strict -- echo "✅ Postgres is up!"

# Run migrations
echo "🔄 Running migrations..."
npx prisma migrate dev --name init

# Seed database
echo "🌱 Seeding database..."
npx prisma db seed

# Start server
echo "🔥 Starting NestJS server..."
npm run start:dev
