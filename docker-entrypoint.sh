#!/bin/sh
set -e

echo "🚀 Starting application..."

# Executar migrações do Prisma
echo "📦 Running database migrations..."
npx prisma migrate deploy

# Iniciar a aplicação
echo "✅ Starting server..."
exec "$@"

