# Multi-stage SPA for Docker Compose (profile `full`).
# Serves static assets behind nginx and proxies /api/* to the `api` service on the Compose network.
# Build context: repository root (same pattern as apps/api/Dockerfile).
#
# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim AS build

WORKDIR /workspace

COPY package.json package-lock.json nx.json tsconfig.base.json ./
COPY apps ./apps

# `npm ci` can fail in Linux containers when the lock was generated on another OS
# (optional native deps differ). `npm install` resolves the tree for this platform.
RUN npm install --no-audit --no-fund \
  && npx nx build web

FROM nginx:1.27-alpine

COPY apps/web/nginx.compose.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/dist/apps/web /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=5 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
