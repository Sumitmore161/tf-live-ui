# Build stage
FROM node:24-alpine AS builder
WORKDIR /app

# Install dependencies for Prisma
RUN apk add --no-cache openssl

# Copy package files
COPY package*.json ./
COPY prisma.config.ts ./
COPY src/prisma ./src/prisma

# Install all dependencies (including dev for build)
RUN npm ci

# Generate Prisma client (no database connection needed)
RUN npx prisma contract emit

# Copy rest of source
COPY . .

# Build Next.js
RUN npm run build

# Runtime stage
FROM node:24-alpine AS runner
WORKDIR /app

# Create non-root user
RUN addgroup -g 1000 -S nextjs && \
    adduser -u 1000 -S nextjs -G nextjs

# Copy standalone output
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Copy Prisma generated files for runtime
COPY --from=builder /app/src/prisma ./src/prisma

# Change ownership
RUN chown -R nextjs:nextjs /app

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]