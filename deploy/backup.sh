#!/usr/bin/env bash
# Nightly backup of the database and uploaded photos, keeping the last 14 days.
# Cron (as the mehrava user):  30 3 * * *  bash /srv/mehrava/deploy/backup.sh
# Copy /var/backups/mehrava off the server regularly; a backup on the same disk is not enough.
set -euo pipefail
cd "$(dirname "$0")/.."
set -a; source .env; set +a

DEST=/var/backups/mehrava
STAMP=$(date +%F)
mkdir -p "$DEST"

pg_dump --dbname="${DATABASE_URL%%\?*}" --format=custom --file="$DEST/db-$STAMP.dump"
tar -czf "$DEST/uploads-$STAMP.tar.gz" -C "${UPLOAD_DIR:-storage/uploads}" .

find "$DEST" -type f -mtime +14 -delete
echo "backup ok: $DEST ($STAMP)"
