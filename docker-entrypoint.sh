#!/bin/sh
set -e

echo "🚀 Starting application..."

wait_for_db() {
  echo "⏳ Waiting for database to be ready..."
  max_attempts=30
  attempt=0
  
  while [ $attempt -lt $max_attempts ]; do
    if node -e "
      const { PrismaClient } = require('@prisma/client');
      const prisma = new PrismaClient();
      prisma.\$connect()
        .then(() => {
          prisma.\$disconnect();
          process.exit(0);
        })
        .catch((err) => {
          console.error('Connection error:', err.message);
          process.exit(1);
        });
    " 2>/dev/null; then
      echo "✅ Database is ready!"
      return 0
    fi
    
    attempt=$((attempt + 1))
    if [ $attempt -lt $max_attempts ]; then
      echo "⏳ Attempt $attempt/$max_attempts - Database not ready yet, waiting 2 seconds..."
      sleep 2
    fi
  done
  
  echo "⚠️  Database connection timeout after $max_attempts attempts, but continuing..."
  return 1
}

run_migrations() {
  echo "🗑️  Resetting database (drop and migrate)..."
  npx prisma migrate reset --force --skip-seed || {
    echo "⚠️  Database reset failed, retrying in 5 seconds..."
    sleep 5
    npx prisma migrate reset --force --skip-seed || {
      echo "❌ Database reset failed after retry"
      exit 1
    }
  }
}

run_seed() {
  echo "🌱 Running database seed..."
  if [ -f ./node_modules/.bin/tsx ]; then
    echo "✅ Using tsx from node_modules..."
    ./node_modules/.bin/tsx prisma/seed.ts || {
      echo "⚠️  Seed failed, retrying in 5 seconds..."
      sleep 5
      ./node_modules/.bin/tsx prisma/seed.ts || {
        echo "❌ Seed failed after retry"
        exit 1
      }
    }
  else
    echo "⚠️  tsx not found in node_modules, trying npx..."
    npx --yes tsx prisma/seed.ts || {
      echo "⚠️  Seed failed with npx, trying npm run..."
      npm run prisma:seed || {
        echo "⚠️  Seed failed, retrying in 5 seconds..."
        sleep 5
        npm run prisma:seed || {
          echo "❌ Seed failed after retry"
          exit 1
        }
      }
    }
  fi
}

if [ "$(id -u)" = "0" ]; then
  sleep 3
  wait_for_db
  run_migrations
  run_seed
  
  if [ "$NODE_ENV" = "development" ]; then
    echo "🔄 Generating Prisma Client for development..."
    npx prisma generate || {
      echo "⚠️  Prisma generate failed, but continuing..."
    }
  fi
  
  echo "✅ Switching to nodejs user and starting server..."
  exec su-exec nodejs "$@"
else
  sleep 3
  wait_for_db
  run_migrations
  run_seed
  
  if [ "$NODE_ENV" = "development" ]; then
    echo "🔄 Generating Prisma Client for development..."
    npx prisma generate || {
      echo "⚠️  Prisma generate failed, but continuing..."
    }
    echo "✅ Starting development server..."
    exec pnpm run dev
  else
    echo "✅ Starting production server..."
    exec "$@"
  fi
fi
