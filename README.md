# Hermes Agent Subscription Platform

SaaS platform where users subscribe, get a pre-installed Hermes AI agent on shared VPS infrastructure, and communicate through a built-in chat panel.

## Features

- **Subscription billing** via Stripe (Checkout + webhooks)
- **Google OAuth** authentication via NextAuth.js
- **Auto-provisioning** of isolated Hermes Agent Docker containers per subscriber
- **Streaming chat panel** proxied to Hermes OpenAI-compatible API
- **BYOK** — users bring their own LLM API keys (encrypted at rest)
- **Admin dashboard** for users, subscriptions, agents, and VPS hosts
- **VPS heartbeat** monitoring for shared host capacity

## Tech Stack

- Next.js 15 (App Router) + TypeScript + Tailwind CSS
- PostgreSQL + Prisma ORM
- Redis + BullMQ (provisioning job queue)
- Stripe (subscriptions)
- NextAuth.js (Google OAuth)
- SSH2 (VPS provisioning)

## Quick Start

### 1. Start infrastructure

```bash
docker compose up -d
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env with your keys (see below)
```

### 3. Install and setup database

```bash
npm install
npx prisma db push
npm run db:seed
```

### 4. Run the app

```bash
# Terminal 1: Web app
npm run dev

# Terminal 2: Provisioner worker
npm run worker
```

### 5. Development mode

Set `MOCK_PROVISIONING=true` in `.env` to skip SSH/Docker provisioning and use a mock Hermes agent URL instead.

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |
| `NEXTAUTH_URL` | App URL (e.g. `http://localhost:3000`) |
| `NEXTAUTH_SECRET` | Random 32+ char secret |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `STRIPE_STARTER_PRICE_ID` | Stripe Price ID for Starter plan |
| `ENCRYPTION_KEY` | 32+ char key for AES-256 encryption |
| `MOCK_PROVISIONING` | `true` to skip real VPS provisioning |
| `VPS_SSH_PRIVATE_KEY_PATH` | Path to SSH key for VPS access |

## VPS Host Setup

Bootstrap a shared VPS for agent hosting:

```bash
# On the VPS (Ubuntu 24.04)
bash scripts/bootstrap-vps.sh
```

Then add the host to the database via seed or admin, and configure SSH key access from the platform.

## Architecture

```
User → Next.js App → Stripe (billing)
                   → Chat API → Hermes Agent (Docker on shared VPS)
                   → BullMQ Worker → SSH → Docker provision/teardown
```

Each subscriber gets an isolated Docker container with:
- Dedicated `HERMES_HOME` volume
- Unique API port (18000–19999 range)
- Per-user API server key (encrypted in DB)

## Project Structure

```
src/
├── app/                  # Next.js pages and API routes
├── components/           # React components (chat, admin, etc.)
├── lib/                  # Core libraries (auth, stripe, provisioner, etc.)
└── workers/              # BullMQ background workers
prisma/
├── schema.prisma         # Database schema
└── seed.ts               # Seed plans and default VPS host
scripts/
└── bootstrap-vps.sh      # VPS host setup script
```

## API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/checkout` | POST | Create Stripe checkout session |
| `/api/webhooks/stripe` | POST | Handle subscription lifecycle |
| `/api/chat` | POST/GET | Stream chat / list sessions |
| `/api/agents/provision` | GET/POST | Agent status / enqueue provision |
| `/api/settings/api-keys` | GET/POST/DELETE | Manage BYOK API keys |
| `/api/admin` | GET | Admin dashboard data |
| `/api/vps/heartbeat` | POST | VPS host capacity reporting |

## License

MIT
