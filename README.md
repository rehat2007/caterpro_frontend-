# CaterPro — Frontend (Client)

**CaterPro** is a catering service management platform that connects customers with professional catering businesses. Customers explore fixed-price catering packages, request bookings for their events, track progress, and pay the full amount only **after** the service is completed. Catering managers manage packages, menus, booking requests and events; admins manage the whole platform.

> This repository contains the **Next.js frontend** (UI + Better Auth). The Express + MongoDB REST API lives in the separate backend repository: [caterpro_backend-](https://github.com/rehat2007/caterpro_backend-).

## Live Site

- **Live URL:** https://caterpro-frontend.vercel.app
- **Backend API:** https://caterpro-backend-uxe3.onrender.com/api

## Demo Accounts

Seeded with `npm run seed` in the backend repository (change these for submission/production):

| Role | Email | Password |
|---|---|---|
| Admin | `admin@caterpro.com` | `Admin@12345` |
| Catering Manager (Royal Spice Caterers) | `manager@caterpro.com` | `Manager@12345` |
| Catering Manager (Shahi Dawat Catering) | `manager2@caterpro.com` | `Manager@12345` |
| Customer | `customer@caterpro.com` | `Customer@12345` |
| Additional demo customers | `rafiq@caterpro.com`, `nusrat@caterpro.com`, `karim@caterpro.com` | `Reviewer@12345` |

## Key Features

**Public**
- Home page: hero with both CTAs, **dynamic Featured Packages** (loading/empty/error states), How CaterPro Works, **dynamic Popular Categories**, Why Choose CaterPro, **dynamic Testimonials** (hidden when empty), partner CTA band, footer with newsletter UI and the new X logo.
- All Catering Packages (`/packages`): **server-side** search by name, category filter, price-range filter (presets + custom min/max), price sorting (low→high / high→low), pagination, result count, clear filters, URL-synced state, mobile filter sheet.
- Package Details (`/packages/[id]`): image gallery, fixed price per person, minimum guests, full menu grouped by food category, additional info, verified manager card, wishlist button, booking request modal (live total preview — the real total is calculated on the server).
- About Us, Contact Us (validated form → stored in DB), Become a Catering Partner (`/partner` — apply → admin approves), custom 404 / unauthorized pages.
- **CaterPro Assistant**: floating AI chat widget (Gemini-powered on the server, grounded in live packages, markdown replies with package links, loading/typing indicator, retry, suggestions).

**Authentication (Better Auth + MongoDB adapter)**
- Email/password register & login (Zod validation, show/hide password, friendly error messages) and **Google social login**.
- JWT plugin (`authClient.token()`) → `Authorization: Bearer <jwt>` for every Express API call; short-lived token cached and refreshed automatically, one retry on 401.
- Roles (`customer`, `manager`, `admin`) and `isActive` are **server-only fields** (`input: false`) — users can never self-assign a role.
- Refresh-safe server-side route guards on every dashboard layout; sessions persist across reloads.

**Customer dashboard** (`/dashboard/customer`)
- Overview: Total Bookings, Pending Requests, Confirmed Bookings, Completed Events, Total Amount Paid, awaiting-payment alert, booking status donut chart, recent bookings.
- Explore Packages, Saved Packages (wishlist), Profile management (name, phone, avatar upload).
- My Bookings (status filter, pagination, payment history tab) and Booking Details: progress stepper, cancel pending request, **Pay Now after completion**, **download quotation PDF**, write a review (only after completed + paid), report an issue, timeline.

**Catering Manager dashboard** (`/dashboard/manager`)
- Overview: packages, requests, confirmed, completed, revenue, awaiting payment, monthly revenue bar chart, status donut, popular packages, recent requests.
- Manage Packages: CRUD with **nested menu items** (add/edit/remove items, photos), image uploads, publish/draft toggle, archive-safe delete.
- Booking Requests: accept / reject with reason, read-only package snapshot (price cannot be changed).
- Confirmed Events: strict workflow `Confirmed → Preparation → In Progress → Completed`, with confirmation dialogs. Managers can never mark a booking as paid.
- Event Calendar: month/week/agenda calendar colour-coded by event status.
- Payments & Revenue: revenue summary, transaction history + details, completed bookings awaiting customer payment.
- Business Profile: business info, contact, address, images + personal info.

**Admin dashboard** (`/dashboard/admin`)
- Overview: platform KPIs, revenue chart, booking status donut, popular packages, top managers, flagged issues alert, recent bookings.
- Managers: list, view details (packages + bookings + stats), **Add Manager**, activate/deactivate, and **Partner Requests** (approve / reject with note).
- Customers: search, view activity, change role (guarded: no self-demotion, no last-admin removal, no demoting managers with active events).
- Packages: search/filter all packages, view, admin edit, hide/show, remove (soft delete).
- Categories: full CRUD with image upload + icon picker (delete blocked while in use).
- Bookings: search + filters (manager, event date range, payment status, booking status, flagged), resolve/dismiss reported issues, cancel fraudulent bookings with reason.
- Transactions: platform revenue summary, search/filter, transaction details.

## Tech Stack

- **Next.js 16** (App Router, Turbopack) · React 19 · TypeScript
- **Tailwind CSS v4** + **shadcn/ui** (radix-nova style) with a custom warm culinary theme
- **Better Auth** (`better-auth` + MongoDB adapter + JWT plugin + Google OAuth)
- **TanStack Query**, **React Hook Form + Zod**, **sonner** toasts
- **Motion** (Framer Motion) animations, **Recharts** charts, **lucide-react** icons
- **react-big-calendar** + **date-fns** (event calendar), **react-markdown** (AI assistant)

## Getting Started

```bash
npm install
cp .env.example .env.local    # fill in real values
npm run dev                   # http://localhost:3000
```

The backend API should be running at `http://localhost:5000` (see `NEXT_PUBLIC_API_URL`).

### Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start the development server |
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
| `BETTER_AUTH_URL` | Must equal the public frontend URL (cookies + JWT issuer/audience) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth credentials (redirect URI: `${BETTER_AUTH_URL}/api/auth/callback/google`) |

## How Authentication Works

1. Better Auth runs inside Next.js at `/api/auth/*` and stores users/sessions/accounts/JWKS in the shared MongoDB database (`caterpro`).
2. `role` and `isActive` are Better Auth `additionalFields` with `input: false` — they can only be changed by the backend (Admin APIs).
3. `src/lib/api.ts` calls `authClient.token()` (JWT plugin), caches the token until shortly before expiry, and sends it as `Authorization: Bearer <jwt>` to Express. Express verifies it against `${BETTER_AUTH_URL}/api/auth/jwks` and loads the fresh user from MongoDB for role checks.
4. Dashboard layouts are server components that call `requireRole(...)` (`src/lib/session.ts`) — unauthenticated users are redirected to `/login`, wrong roles to `/unauthorized`.

## Folder Structure

```
src/
├── app/
│   ├── (auth)/                # login, register (split-screen layout)
│   ├── (public)/              # home, packages, packages/[id], about, contact, partner, unauthorized
│   ├── auth/redirect/         # post-OAuth role routing
│   ├── api/auth/[...all]/     # Better Auth route handler
│   ├── dashboard/             # customer / manager / admin dashboards (role-guarded layouts)
│   ├── layout.tsx  globals.css  loading.tsx  error.tsx  not-found.tsx
├── components/
│   ├── ui/                    # shadcn/ui primitives
│   ├── layout/                # navbar, footer
│   ├── home/                  # hero, how-it-works, featured, categories, why-choose, testimonials, partner-cta
│   ├── packages/              # package-card, packages-browser, package-details, wishlist
│   ├── bookings/              # booking modal, customer bookings + booking details
│   ├── manager/               # manager overview, packages, bookings, events, calendar, payments, profile
│   ├── admin/                 # admin overview, managers, customers, packages, categories, bookings, transactions
│   ├── ai/                    # ai-assistant-widget
│   └── shared/                # brand logo, status badges, package form, image upload, pagination, etc.
├── lib/                       # auth, auth-client, api client, session guards, constants, helpers, validations
├── hooks/                     # use-debounced-value, use-logout
└── types/                     # shared TypeScript interfaces
```

## Payment Note (Stripe test mode)

Stripe does not support BDT or Bangladesh-based merchants, so the booking page shows the **BDT total** while Stripe Checkout charges the **USD equivalent** (converted on the backend via `BDT_PER_USD`). The deployed site runs in **Stripe test mode** — use test card `4242 4242 4242 4242`, any future expiry and any CVC. All records, receipts, PDFs and dashboards stay in BDT. Payment is available **only after** the manager marks the event as Completed, and payment status becomes Paid only after server-side verification.

## Deployment (Vercel)

1. Import this repository in Vercel (framework preset: Next.js; root directory: repository root).
2. Add all environment variables from the table above (production values: `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` = `https://caterpro-frontend.vercel.app`, `NEXT_PUBLIC_API_URL` = `https://caterpro-backend-uxe3.onrender.com/api`).
3. Add the production redirect URI `https://caterpro-frontend.vercel.app/api/auth/callback/google` to the Google OAuth client.
4. In the backend, set `BETTER_AUTH_URL` and `FRONTEND_URL` to the same Vercel URL (`https://caterpro-frontend.vercel.app`) so JWKS verification and CORS work.

## npm Packages Used

**Runtime:** `next`, `react`, `react-dom`, `better-auth`, `mongodb`, `@tanstack/react-query`, `react-hook-form`, `zod`, `@hookform/resolvers`, `motion`, `date-fns`, `react-markdown`, `react-big-calendar`, `recharts`, `sonner`, `next-themes`, `lucide-react`, `radix-ui`, `class-variance-authority`, `cn`, `tw-animate-css`, `shadcn`

**Dev:** `typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `@types/react-big-calendar`, `tailwindcss`, `@tailwindcss/turbopack`, `eslint`, `eslint-config-next`
