#!/bin/sh
set -e

# Install dependencies if needed
if [ ! -d node_modules ] || [ package-lock.json -nt node_modules ]; then
  echo "Installing dependencies..."
  npm install
fi

# Always generate Prisma client to keep types in sync
if [ -f "prisma/schema.prisma" ]; then
  echo "Generating Prisma client..."
  npx prisma generate
fi

if [ -f "./wait-for-postgres.sh" ]; then
  chmod +x ./wait-for-postgres.sh
fi

exec "$@"
