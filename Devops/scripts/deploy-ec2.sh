#!/usr/bin/env bash
set -Eeuo pipefail

# Run from the repository root on the EC2 instance.
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if [[ ! -f .env ]]; then
  echo 'ERROR: .env is missing. Create it from .env.example and set production values.' >&2
  exit 1
fi

if ! command -v docker >/dev/null 2>&1; then
  echo 'ERROR: Docker is not installed.' >&2
  exit 1
fi
if ! docker compose version >/dev/null 2>&1; then
  echo 'ERROR: Docker Compose plugin is not installed.' >&2
  exit 1
fi

echo 'Validating Docker Compose configuration...'
docker compose config --quiet

echo 'Building and starting SkillSync services...'
docker compose up -d --build --remove-orphans

echo 'Current service status:'
docker compose ps

echo 'Recent service logs:'
docker compose logs --tail=50
