# Travelathon Frontend

Next.js 16 (App Router) frontend for event-based itinerary planner.

## Quick Start (Local)

```bash
# Create external network (once)
docker network create tf-live-network

# Copy .env.example to .env.local and fill in values
cp .env.example .env.local
# Edit .env.local with Supabase credentials

# Start frontend only (connects to backend via host.docker.internal)
docker compose up --build
```

Frontend runs on `http://localhost:3000`

Backend must be running on `http://localhost:8080` (or set `NEXT_PUBLIC_DOMAIN_NAME` in `.env.local`)

## Production Deployment

### Prerequisites
- Oracle Cloud ARM64 Ubuntu server
- Docker & Docker Compose installed
- Domain pointing to server (e.g., `sumit.duckdns.org`)
- Backend already deployed on same network

### Server Setup

```bash
# Create external network (if not exists)
docker network create tf-live-network

# Copy .env.example to .env and fill in values
cp .env.example .env
# Edit .env with DOMAIN, Supabase credentials, and DB_PASSWORD
```

### Deploy

```bash
# Build and start production stack (frontend + Caddy)
docker compose -f docker-compose.prod.yml up --build -d

# Check logs
docker compose -f docker-compose.prod.yml logs -f
```

Services:
- Frontend: `http://frontend:3000` (internal)
- Caddy: ports 80/443 (public HTTPS at `https://${DOMAIN}`)
- API proxied to backend at `http://backend:8080`

### Update

```bash
git pull
docker compose -f docker-compose.prod.yml build --no-cache frontend
docker compose -f docker-compose.prod.yml up -d frontend
```

### Caddy Data Backup

```bash
# Backup Caddy data (certificates, config)
docker run --rm -v tf-live-ui_caddy_data:/data -v $(pwd):/backup alpine \
  tar czf /backup/caddy_data_$(date +%F).tar.gz -C /data .

# Restore
docker run --rm -v tf-live-ui_caddy_data:/data -v $(pwd):/backup alpine \
  tar xzf /backup/caddy_data_2026-01-15.tar.gz -C /data
```

## Environment Variables

### Build-time (passed as Docker build args)

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_DOMAIN_NAME` | Backend URL for browser calls | `https://sumit.duckdns.org` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | `https://xxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key | `sb_publishable_...` |
| `BACKEND_URL` | Internal backend URL for rewrites | `http://backend:8080` |

### Runtime (in .env, not baked into image)

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection (prod: `postgresql://postgres:${DB_PASSWORD}@postgres:5432/travel_db`) |
| `DOMAIN` | Production domain for Caddy |
| `DB_PASSWORD` | PostgreSQL password (shared with backend) |

## Local Development

### Without Docker

```bash
# Install dependencies
npm install

# Generate Prisma client
npm run contract:emit

# Run dev server
npm run dev
```

### With Docker (Local)

```bash
# Ensure backend is running on localhost:8080
# Ensure PostgreSQL is accessible via host.docker.internal:5432

docker compose up --build
```

## Tech Stack

- Next.js 16.1.5 (App Router)
- React 19.2.3
- TypeScript
- Prisma 8 ORM (`@prisma/orm-postgres`)
- Supabase (`@supabase/supabase-js`)
- Tailwind CSS 4
- Radix UI
- Node 24 (Docker)

## Project Structure

```
src/
├── app/                    # App Router pages
│   ├── page.tsx           # Home
│   ├── search/            # Event search
│   ├── packages/[id]/     # Package details
│   ├── itinerary/         # AI itinerary
│   └── my-bookings/       # User bookings
├── components/            # React components
│   ├── ui/               # Base UI components
│   └── Home/             # Home page sections
├── context/              # React context (Auth)
├── lib/                  # Utilities (Supabase, Prisma)
├── prisma/               # Prisma ORM contract
│   ├── contract.prisma   # Schema
│   ├── contract.json     # Emitted contract
│   ├── contract.d.ts     # TypeScript types
│   └── db.ts             # Client
└── types/                # TypeScript types
```

## Prisma Commands

```bash
# Emit contract (generate client)
npm run contract:emit

# Note: Prisma 8 uses contract.emit, not prisma generate
# No database connection needed for contract emit
```

## API Calls

All browser calls use relative `/api/*` paths:
- In production: Caddy proxies `/api/*` → `http://backend:8080`
- In local Docker: Next.js rewrites `/api/*` → `http://host.docker.internal:8080`
- In local dev: Next.js rewrites `/api/*` → `http://localhost:8080`

Server-side code (Prisma) uses `DATABASE_URL` directly to PostgreSQL.

## Caddy Configuration

Caddy handles:
- HTTPS via Let's Encrypt (automatic)
- `/api/*` → backend proxy
- `/*` → Next.js frontend
- Security headers

Config in `Caddyfile`.