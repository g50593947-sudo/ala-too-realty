#!/usr/bin/env bash
# Обновить сайт на сервере: отправляет последний коммит, пересобирает Docker-образ и перезапускает контейнер.
# База данных, загруженные фото и сертификаты лежат в Docker-томах и не затрагиваются; .env на сервере тоже.
set -euo pipefail
SERVER="root@77.238.227.113"
KEY="$HOME/.ssh/ala_too_server"
cd "$(dirname "$0")"

git archive --format=tar HEAD | ssh -i "$KEY" -o IdentitiesOnly=yes "$SERVER" '
set -e
cd /srv/ala-too/app
tar -xf -
docker compose up -d --build --remove-orphans
docker image prune -f >/dev/null
docker compose ps --format "{{.Service}}: {{.State}}"
'
echo "Готово: https://alatoorealty.freeddns.org"
