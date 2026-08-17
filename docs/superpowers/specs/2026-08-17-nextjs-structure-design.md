# ds-tracker — Next.js Project Structure Design

**Date:** 2026-08-17
**Status:** Approved

## Goal

Create the initial Next.js project structure for **ds-tracker** in `D:\Project\ds-tracker` (currently an empty folder): a dashboard web app scaffold that runs out of the box and is ready to grow.

## Requirements

- Dashboard web app built on Next.js (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui for styling and UI primitives
- Mock dashboard data for now (no application database)
- Authentication with Better Auth (email/password provider)
- npm as package manager (only package manager installed)

## Approach

Scaffold with the official CLI, then layer in shadcn/ui and Better Auth:

1. `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"` (App Router, `src/` directory, Tailwind v4, Turbopack dev)
2. `npx shadcn@latest init` + a starter set of primitives (button, card, input, label)
3. Better Auth init (email/password) with its own SQLite database
4. Add route groups, layouts, mock data, and auth pages
5. `git init` + initial commit

## Folder Structure

```
ds-tracker/
├── public/                       # static assets
├── src/
│   ├── app/
│   │   ├── (auth)/               # route group — no shell chrome
│   │   │   ├── sign-in/page.tsx
│   │   │   └── sign-up/page.tsx
│   │   ├── (dashboard)/          # route group — protected, dashboard shell
│   │   │   ├── layout.tsx        # sidebar + header wrapping dashboard pages
│   │   │   └── page.tsx          # overview with mock stat cards
│   │   ├── api/auth/[...all]/route.ts   # Better Auth handler
│   │   ├── globals.css
│   │   ├── layout.tsx            # root layout (html, body, fonts)
│   │   └── page.tsx              # landing → /dashboard when signed in, /sign-in otherwise
│   ├── components/
│   │   ├── ui/                   # shadcn/ui primitives
│   │   ├── dashboard/            # app-specific: sidebar, header, stat cards
│   │   └── auth/                 # sign-in form, sign-up form
│   ├── lib/
│   │   ├── auth.ts               # Better Auth server instance
│   │   ├── auth-client.ts        # Better Auth React client ("use client")
│   │   └── utils.ts              # cn() helper
│   ├── data/dashboard.ts         # mock dashboard data (TS module)
│   └── types/                    # shared TypeScript types
├── .env / .env.example           # BETTER_AUTH_SECRET, BETTER_AUTH_URL
└── (config: package.json, tsconfig.json, next.config.ts,
     postcss.config.mjs, eslint.config.mjs, components.json)
```

Route groups `(auth)` / `(dashboard)` keep URLs clean (`/sign-in`, `/dashboard`) while giving each group its own layout — the dashboard shell only wraps dashboard pages.

## Auth Flow

- Provider: Better Auth, email/password.
- Better Auth requires persistent user storage, so it gets its own small **SQLite** database (local file, via the Better Auth CLI init). The dashboard's application data remains mock; only auth uses the DB.
- Protection: middleware + server-side session check (`nextCookies()` from Better Auth).
  - Unauthenticated → dashboard routes redirect to `/sign-in`.
  - Authenticated → `/sign-in` and `/sign-up` redirect to `/dashboard`.
- Sign-in/up forms are client components using `authClient` from `lib/auth-client.ts`.

## Data Flow

- Dashboard pages are server components reading mock data from `src/data/dashboard.ts`.
- Shared types live in `src/types/`.
- No external API calls at this stage.

## Error Handling

- Inline form errors only; Next.js default error boundaries. No custom error infrastructure (YAGNI).

## Testing

Not set up in this scaffold. Add when there is real logic worth testing.

## Out of Scope

- Application database (Prisma/Drizzle for app data)
- Charts and data visualization
- Roles/permissions beyond "signed in"
- Dark mode theming
- CI/CD
