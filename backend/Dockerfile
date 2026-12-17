# ---------- Stage 1: frontend build ----------
FROM node:20-alpine AS frontend
WORKDIR /frontend
COPY BuildMart/package*.json ./
RUN npm ci
COPY BuildMart/ ./
RUN npm run build

# ---------- Stage 2: backend deps ----------
FROM node:20-alpine AS deps
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci

# ---------- Stage 3: backend build ----------
FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY backend/ ./
RUN npm run build

# ---------- Stage 4: prod-deps ----------
FROM node:20-alpine AS prod-deps
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --omit=dev

# ---------- Stage 5: runtime ----------
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=frontend /frontend/dist ./public
COPY backend/package*.json ./

USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]