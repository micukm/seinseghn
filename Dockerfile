# syntax=docker/dockerfile:1.7
# SEINSEG — imagen de producción (Next.js standalone). Pensada para Coolify.

FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM node:22-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# Variables públicas: se incrustan en el build (configúrelas como "Build Variables" en Coolify).
ARG NEXT_PUBLIC_SITE_URL=https://seinseg.hn
ARG NEXT_PUBLIC_CONTACT_ENDPOINT=/api/contact
ARG NEXT_PUBLIC_GOOGLE_PLAY_URL=
ARG NEXT_PUBLIC_APP_STORE_URL=
ARG NEXT_PUBLIC_SHOW_ASSET_BADGES=
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_CONTACT_ENDPOINT=$NEXT_PUBLIC_CONTACT_ENDPOINT \
    NEXT_PUBLIC_GOOGLE_PLAY_URL=$NEXT_PUBLIC_GOOGLE_PLAY_URL \
    NEXT_PUBLIC_APP_STORE_URL=$NEXT_PUBLIC_APP_STORE_URL \
    NEXT_PUBLIC_SHOW_ASSET_BADGES=$NEXT_PUBLIC_SHOW_ASSET_BADGES
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
RUN addgroup -S nodejs -g 1001 && adduser -S nextjs -u 1001 -G nodejs
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/robots.txt >/dev/null || exit 1
CMD ["node", "server.js"]
