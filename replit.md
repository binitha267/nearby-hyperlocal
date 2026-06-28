# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

Hosts the **Nearby** demo — a hyperlocal service marketplace for Indira Nagar, Bengaluru.
Single hardcoded customer ("Aanya Sharma"), no auth, INR (₹) currency.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite, wouter, TanStack Query, shadcn/ui, Tailwind v4, lucide-react
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle for API)

## Artifacts

- `artifacts/api-server` — Express API. Routes under `/api/*`.
- `artifacts/hyperlocal` — React + Vite frontend, served at `/`.
- `artifacts/mockup-sandbox` — design preview sandbox (unused in final demo).

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server exec tsx src/scripts/seed.ts` — seed all demo data

## Demo Data

10 providers across 4 categories (plumbing, electrical, cleaning, AC repair),
seeded with reviews, completed bookings, an upcoming booking, an open
multi-quote request, and favorites — all attributed to customer "Aanya Sharma".
Provider portraits are AI-generated, stored in
`artifacts/hyperlocal/public/providers/`.

## Frontend Routes

- `/` — Discover (greeting, summary, recommendations, categories, top providers, recent activity)
- `/providers` — Browse list / map toggle, filters
- `/providers/:id` — Provider detail with services, reviews, booking dialog
- `/request/new` — Post a new multi-quote request
- `/requests` — My requests
- `/requests/:id` — Request detail with competitive quotes
- `/bookings` — My bookings
- `/bookings/:id` — Booking detail with invoice, timeline, guarantee, review form
- `/favorites` — Saved providers
- `/prices` — Local price transparency dashboard

## API Endpoints

`/api/categories`, `/api/providers`, `/api/providers/:id`,
`/api/providers/:id/reviews`, `/api/requests`, `/api/requests/:id`,
`/api/requests/:id/accept`, `/api/bookings`, `/api/bookings/:id`,
`/api/bookings/:id/complete`, `/api/bookings/:id/review`,
`/api/favorites`, `/api/favorites/:providerId`,
`/api/dashboard/{summary,activity,recommendations,price-stats,top-providers}`.

## Image Generation Note

Free-tier image generation is capped at 10 images per session. All 10 provider
portraits live in `artifacts/hyperlocal/public/providers/`. To add more,
duplicate seeds carefully or generate in a fresh session.

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
