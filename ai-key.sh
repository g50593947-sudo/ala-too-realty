#!/usr/bin/env bash
# Подключить ИИ-поиск: спрашивает ключ Claude Console и записывает его в .env на сервере.
# Ключ не показывается на экране, не попадает в историю команд и в GitHub.
set -euo pipefail
SERVER="root@77.238.227.113"
KEY="$HOME/.ssh/ala_too_server"
SITE="https://alatoorealty.freeddns.org"

printf 'Вставьте ключ (начинается с sk-ant-) и нажмите Enter. На экране его видно не будет: '
read -rs AI_KEY; echo
AI_KEY="$(printf %s "$AI_KEY" | tr -d '[:space:]')"
[[ "$AI_KEY" =~ ^sk-ant-[A-Za-z0-9_-]{20,}$ ]] || { echo "Это не похоже на ключ. Он должен начинаться с sk-ant-. Ничего не изменено."; exit 1; }

printf '%s\n' "$AI_KEY" | ssh -i "$KEY" -o IdentitiesOnly=yes "$SERVER" '
set -e
IFS= read -r k
cd /srv/ala-too/app
umask 077
grep -v "^ANTHROPIC_API_KEY=" .env > .env.new || true
[ -s .env.new ] && [ -n "$(tail -c1 .env.new)" ] && echo >> .env.new
printf "ANTHROPIC_API_KEY=%s\n" "$k" >> .env.new
cat .env.new > .env && rm -f .env.new
docker compose up -d app >/dev/null 2>&1
'
unset AI_KEY
echo "Ключ записан, сайт перезапускается…"
for _ in $(seq 30); do curl -fs "$SITE/api/ai-poisk" 2>/dev/null | grep -q '"on":true' && break; sleep 2; done

if curl -fs -m 40 -X POST "$SITE/api/ai-poisk" -H 'Content-Type: application/json' -d '{"q":"двухкомнатная квартира","lang":"ru"}' | grep -q '"answer"'; then
  echo "Готово! ИИ-поиск работает: $SITE"
else
  echo "Ключ записан, но ИИ не ответил. Чаще всего на балансе Claude Console нет денег или ключ скопирован не полностью."
fi
