#!/usr/bin/env bash
# Update the live site to the latest main: run as the `mehrava` user in /srv/mehrava.
#   bash deploy/deploy.sh
# Stops on the first error; the running site keeps serving the old build until the restart.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "> Fetching latest code"
git fetch --quiet origin main
git reset --hard origin/main

echo "> Installing dependencies"
npm ci --no-audit --no-fund

echo "> Applying database migrations"
npx prisma migrate deploy

echo "> Building"
npm run build

echo "> Restarting"
sudo systemctl restart mehrava

for i in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:3000/api/health >/dev/null; then
    echo "  ok: site is up"
    exit 0
  fi
  sleep 1
done
echo "  ERROR: site did not answer /api/health within 30s — check: journalctl -u mehrava -n 100" >&2
exit 1
