#!/usr/bin/env bash
# Обновить сайт на сервере: отправляет последний коммит, пересобирает и перезапускает.
# База данных (prisma/prod.db), .env и загруженные фото на сервере не затрагиваются.
set -euo pipefail
SERVER="root@77.238.227.113"
KEY="$HOME/.ssh/ala_too_server"
cd "$(dirname "$0")"

git archive --format=tar HEAD | ssh -i "$KEY" -o IdentitiesOnly=yes "$SERVER" '
set -e
cd /srv/ala-too/app
tar -xf -
chown -R alatoo:alatoo /srv/ala-too
sudo -u alatoo -H bash -c "cd /srv/ala-too/app && export NEXT_TELEMETRY_DISABLED=1 && npm ci --no-audit --no-fund --loglevel=error && npx prisma db push --skip-generate && npx prisma generate && npm run build" >/tmp/ala-too-build.log 2>&1 || { tail -40 /tmp/ala-too-build.log; exit 1; }
systemctl restart ala-too
sleep 4
systemctl is-active ala-too
'
echo "Готово: https://alatoorealty.freeddns.org"
