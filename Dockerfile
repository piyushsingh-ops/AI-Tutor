# Multi-stage Dockerfile for AI Tutor Platform
FROM node:22-alpine AS build

WORKDIR /app

# Install client dependencies and build
COPY client/package*.json ./client/
RUN cd client && npm ci

COPY client/ ./client/
RUN cd client && npm run build

# Production server stage
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8000

COPY server/package*.json ./server/
RUN cd server && npm ci --omit=dev

COPY server/ ./server/
COPY --from=build /app/client/dist ./client/dist

EXPOSE 8000

CMD ["node", "server/src/index.js"]
