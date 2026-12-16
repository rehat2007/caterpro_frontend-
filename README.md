# CaterPro — Frontend (Client)

**CaterPro** is a catering service management platform that connects customers with professional catering businesses. Customers explore fixed-price catering packages, request bookings for their events, track progress, and pay the full amount only after the service is completed. Catering managers manage packages, menus, booking requests and events; admins manage the whole platform.

> This repository contains the **Next.js frontend**. The Express + MongoDB API lives in the separate `caterpro-server` repository.

## Status

Phase 1 boilerplate is complete: project scaffolding, design tokens, shadcn/ui, Better Auth wiring, JWT API client, shared types/helpers and folder structure. Feature pages are built in the following phases (see `PLAN.md`).

## Tech Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 + shadcn/ui (`radix-nova` style)
- Better Auth (`better-auth` + MongoDB adapter + `jwt` plugin + Google OAuth)
- TanStack Query, React Hook Form, Zod
- Motion (Framer Motion), Recharts, lucide-react, sonner
- react-markdown (AI assistant), react-big-calendar + date-fns (event calendar)

## Getting Started

```bash
npm install
cp .env.example .env.local   # then fill in real values
npm run dev                  # http://localhost:3000
```

The Express backend must run on `http://localhost:5000` (see `NEXT_PUBLIC_API_URL`).

### Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_APP_URL` | Public URL of the frontend (`http://localhost:3000` in dev) |
| `NEXT_PUBLIC_API_URL` | Express API base URL including `/api` |
| `MONGODB_URI` | MongoDB Atlas URI (server-side only; used by Better Auth) |
| `MONGODB_DB_NAME` | Database name (default `caterpro`) |
| `BETTER_AUTH_SECRET` | Long random secret for Better Auth |
| `BETTER_AUTH_URL` | Must equal the public frontend URL (cookies + JWT issuer) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth credentials (redirect URI: `${BETTER_AUTH_URL}/api/auth/callback/google`) |

## Folder Structure

```
src/
├── app/                       # App Router pages & layouts
│   ├── api/auth/[...all]/     # Better Auth route handler
│   ├── layout.tsx             # Fonts, metadata, providers
│   ├── page.tsx               # Placeholder home (real Home in Phase 2/5)
│   └── globals.css            # Tailwind v4 + CaterPro theme tokens
├── components/
│   ├── ui/                    # shadcn/ui primitives
│   ├── providers.tsx          # React Query + Tooltip + Toaster
│   └── {layout,home,packages,bookings,dashboard,manager,admin,payments,ai,shared}/
├── lib/
│   ├── auth.ts                # Better Auth server config (role/isActive via additionalFields)
│   ├── auth-client.ts         # Better Auth React client (+ jwtClient, inferAdditionalFields)
│   ├── api.ts                 # apiFetch / apiUploadImage / apiDownload with Bearer JWT
│   ├── constants.ts           # Roles, statuses, nav links, price presets
│   ├── format.ts              # BDT/date formatting helpers
│   └── validations/           # Zod schemas (auth schemas included)
├── hooks/
└── types/                     # Shared TypeScript interfaces
```

## How Authentication Works

1. Better Auth runs in Next.js at `/api/auth/*` and stores `user`, `session`, `account`, `verification` and `jwks` in MongoDB.
2. `role` (`customer | manager | admin`) and `isActive` are Better Auth **additional fields with `input: false`** — clients can never set them at sign-up; only the backend Admin APIs change them.
3. `lib/api.ts` calls `authClient.token()` (JWT plugin), caches the short-lived token and sends `Authorization: Bearer <jwt>` to Express. Express verifies it against `${BETTER_AUTH_URL}/api/auth/jwks` and loads the fresh user from the database for role checks.

## Brand

Warm culinary palette: cream `#FBF6EE`, espresso `#231A14`, saffron `#E08A1E`, paprika `#C8452B`, sage `#5E7153`. Fonts: **Fraunces** (display) + **Plus Jakarta Sans** (body). Tokens live in `src/app/globals.css` (`bg-saffron`, `text-espresso`, `font-heading`, chart/sidebar colors, etc.).

## npm Packages Used

**Runtime:** `next`, `react`, `react-dom`, `better-auth`, `mongodb`, `@tanstack/react-query`, `react-hook-form`, `zod`, `@hookform/resolvers`, `motion`, `date-fns`, `react-markdown`, `react-big-calendar`, `recharts`, `sonner`, `next-themes`, `lucide-react`, `radix-ui`, `class-variance-authority`, `cn`, `tw-animate-css`, `shadcn` (CLI/runtime helpers)

**Dev:** `typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `@types/react-big-calendar`, `tailwindcss`, `@tailwindcss/turbopack`, `eslint`, `eslint-config-next`
