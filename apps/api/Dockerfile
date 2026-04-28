# Build context: repository root (after `npx nx build api --configuration=production`).
# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim

RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=8080

COPY dist/apps/api/package.json dist/apps/api/package-lock.json ./
RUN npm ci --omit=dev

COPY dist/apps/api/main.js ./
COPY dist/apps/api/apps ./apps

COPY apps/api/prisma ./prisma
COPY apps/api/prisma.container.config.ts ./prisma.config.ts

RUN npm install prisma@7.8.0 --no-save \
  && DATABASE_URL="postgresql://todo:todo@127.0.0.1:5432/todo" npx prisma generate --config=prisma.config.ts \
  && npm uninstall prisma --no-save

USER node

CMD ["node", "main.js"]
