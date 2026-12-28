# Anitale

Movies, TV series, and anime discovery, watch-tracking, and live-channel platform built with Next.js, Prisma, Neon PostgreSQL, Auth.js, and TMDB.

## Use Cases

- Discover trending/upcoming movies, shows, and anime with typo-tolerant search and genre/year filters
- View media details (cast, crew, trailers, actor profiles, viewing guides, match deck)
- Track watchlists, custom collections, episode progress, history, and continue-watching
- Stream persistent live HLS channels with admin/public dual monitoring
- Community reviews, ratings, user profiles, and admin moderation dashboard

## Architecture

```mermaid
flowchart LR
    U[Browser / PWA] --> APP[Next.js App Router\nsrc/app]
    APP --> UI[Components\nsrc/components]
    APP --> SVC[Services\nsrc/services]
    SVC --> PRISMA[Prisma ORM\nprisma/schema.prisma]
    PRISMA --> DB[(Neon PostgreSQL)]
    SVC --> TMDB[TMDB API\nsrc/providers/tmdb]
    SVC --> HLS[Live HLS Streams\nsrc/lib/liveStore.ts]
    APP --> AUTH[Auth.js / Neon Auth\nsrc/lib/auth.ts]
```

## Project Parts

| Path | Purpose |
|---|---|
| `src/app/` | Routes: `/movie`, `/show`, `/anime`, `/search`, `/match`, `/live`, `/guides`, `/watchlist`, `/collections`, `/community`, `/calendar`, `/profile`, `/admin`, `/api` |
| `src/components/` | Feature UI (`home`, `media`, `live`, `match`, `search`, `community`, `admin`, `auth`, `ui`) |
| `src/services/` | Domain logic (`media`, `search`, `recommendations`, `releases`, `video`, `community`, `user`, `admin`, `jobs`) |
| `src/providers/` | External integrations (`tmdb/`, `video/`) |
| `src/lib/` | Auth, Prisma client, caching, rate limiting, RBAC, live broadcast helpers |
| `src/data/` | Static guides and live stream seed configs |
| `prisma/` | PostgreSQL schema (`schema.prisma`) and `seed.ts` |

## Environment Variables

Create `.env` with the values your deployment uses:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (Neon) |
| `TMDB_API_KEY` | TMDB API key for media metadata |
| `AUTH_SECRET` / `NEXTAUTH_SECRET` | Auth.js session secret |
| `NEON_AUTH_BASE_URL` / `NEON_AUTH_COOKIE_SECRET` | Neon Auth (Google OAuth) |
| `NEON_AI_GATEWAY_TOKEN` | AI recommendations/features |
| `NEXT_PUBLIC_BASE_URL` | Public app URL |
| `CRON_SECRET` | Protects scheduled refresh endpoints |
| `RESEND_API_KEY` | Transactional emails (optional) |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Payments (optional) |

## Commands

```bash
npm install
npx prisma generate
npm run dev          # Start dev server
```

```bash
npm run typecheck    # TypeScript check
npm run verify:db    # Validate & format Prisma schema
npm run lint         # ESLint
npm test             # Unit tests (Vitest)
npm run test:e2e     # E2E tests (Playwright)
npm run build        # Generate Prisma client & build production app
npm run verify       # Run typecheck + verify:db + lint + test + build
```
