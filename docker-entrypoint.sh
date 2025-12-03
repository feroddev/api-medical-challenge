#!/bin/sh
set -e

echo "🚀 Starting application..."

# Executar migrações do Prisma como root (se necessário)
if [ "$(id -u)" = "0" ]; then
  echo "📦 Running database migrations as root..."
  npx prisma migrate deploy || {
    echo "⚠️  Migration failed, but continuing..."
  }
  # Mudar para usuário nodejs antes de executar o servidor
  echo "✅ Switching to nodejs user and starting server..."
  exec su-exec nodejs "$@"
else
  # Se já estamos como nodejs, executar migrações e servidor
  echo "📦 Running database migrations..."
  npx prisma migrate deploy || {
    echo "⚠️  Migration failed, but continuing..."
  }
  echo "✅ Starting server..."
  exec "$@"
fi

