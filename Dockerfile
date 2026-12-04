# Build stage
FROM node:24-alpine AS builder

WORKDIR /app

# Install dependencies for Prisma
RUN apk add --no-cache openssl

# Copy package files
COPY package*.json ./
COPY prisma.config.ts ./
COPY src/prisma ./src/prisma

# Install dependencies
RUN npm ci

# Generate Prisma client
RUN npx prisma contract emit

# Copy remaining source code
COPY . .

# Pass these build args through so Next.js can inline the public URL and use the backend rewrite target.
ARG NEXT_PUBLIC_DOMAIN_NAME=http://localhost:8080
ARG BACKEND_URL=http://localhost:8080

# Build Next.js
RUN npm run build


# Runtime stage
FROM node:24-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Use the existing non-root node user
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

# Copy Prisma generated files
COPY --from=builder --chown=node:node /app/src/prisma ./src/prisma

USER node

EXPOSE 3000

CMD ["node", "server.js"]