#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."

echo "Starting PostgreSQL (primary)..."
docker compose up -d

echo "Waiting for primary to become healthy..."
for i in $(seq 1 30); do
  if docker inspect --format='{{.State.Health.Status}}' pg-learn-primary 2>/dev/null | grep -q healthy; then
    echo "Primary is healthy."
    break
  fi
  if [ "$i" -eq 30 ]; then
    echo "Timed out waiting for PostgreSQL."
    docker compose logs primary
    exit 1
  fi
  sleep 1
done

echo "Applying schema and seed..."
npm run setup
echo "Setup complete."
