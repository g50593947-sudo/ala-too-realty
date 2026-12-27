# Образ сайта «Ала-Тоо Недвижимость» (Next.js + Prisma/SQLite)
FROM node:22-bookworm-slim AS base
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# ---------- сборка ----------
FROM base AS build
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci --no-audit --no-fund --loglevel=error
COPY . .

# NEXT_PUBLIC_* встраиваются в код при сборке
ARG NEXT_PUBLIC_SITE_URL=https://alatoorealty.freeddns.org
ARG NEXT_PUBLIC_USD_KGS_RATE=87.3
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_USD_KGS_RATE=$NEXT_PUBLIC_USD_KGS_RATE

# Часть страниц (sitemap, разделы каталога) пререндерится при сборке и читает базу.
# Для этого создаём временную базу с демо-данными; в итоговый образ она не попадает,
# а страницы обновятся из настоящей базы при первой ревалидации.
RUN DATABASE_URL="file:/tmp/build.db" sh -c "npx prisma db push --skip-generate && npx tsx prisma/seed.ts" \
 && DATABASE_URL="file:/tmp/build.db" AUTH_SECRET="build-only-placeholder-secret-0123456789abcdef" npm run build \
 && rm -f /tmp/build.db

# ---------- запуск ----------
FROM base AS runtime
ENV NODE_ENV=production \
    DATABASE_URL="file:/data/prod.db"
COPY --from=build --chown=node:node /app /app
RUN mkdir -p /data /app/uploads && chown node:node /data /app/uploads
USER node
VOLUME ["/data", "/app/uploads"]
EXPOSE 3000
# Перед стартом приводим схему базы в соответствие (без удаления данных)
CMD ["sh", "-c", "npx prisma db push --skip-generate && exec npx next start -H 0.0.0.0 -p 3000"]
