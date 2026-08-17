# ds-tracker Next.js Structure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold the ds-tracker dashboard app — Next.js (App Router, TypeScript, Tailwind v4, shadcn/ui) with Better Auth (email/password, SQLite) and a mock-data dashboard.

**Architecture:** Official `create-next-app` scaffold, then shadcn/ui primitives, then Better Auth layered in with its own SQLite DB (via Drizzle). Dashboard pages are server components reading mock data from `src/data/`; auth forms are client components. Route groups `(auth)` and `(dashboard)` keep URLs clean while separating shell chrome.

**Tech Stack:** Next.js 16 (App Router, Turbopack), TypeScript, Tailwind CSS v4, shadcn/ui, Better Auth, Drizzle ORM, better-sqlite3, npm.

## Global Constraints

- Package manager: **npm only** (no pnpm/yarn/bun installed).
- App Router with `src/` directory; import alias `@/*` → `src/*`.
- URLs: `/sign-in`, `/sign-up`, `/dashboard`. Root `/` redirects to `/dashboard` when signed in, `/sign-in` otherwise.
- Dashboard application data is **mock** (TS modules in `src/data/`). Only auth uses a database (SQLite file `sqlite.db`, gitignored).
- Auth: Better Auth, email/password provider only. Env vars: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`.
- UI copy in English.
- Git: commit after each task. Repo already initialized on `main` with `docs/` committed.
- Node v24.13.0, npm 10.5.0, Windows 11, Git Bash available.

---

### Task 1: Scaffold the Next.js app with create-next-app

**Files:**
- Create (by CLI): `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `.gitignore`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `public/`

**Interfaces:**
- Consumes: nothing (repo on `main` with only `docs/` committed).
- Produces: standard Next.js App Router project; default `src/app/page.tsx` and `src/app/layout.tsx` (modified in later tasks).

- [ ] **Step 1: Run create-next-app with explicit flags**

Run from `D:\Project\ds-tracker`:

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --yes
```

Expected: installs dependencies, generates the files listed above, no errors. (The existing `.git/` and `docs/` do not conflict.)

- [ ] **Step 2: Verify the scaffold**

Run: `ls src/app` — Expected: `globals.css  layout.tsx  page.tsx`
Run: `npm run lint` — Expected: no errors.
Run: `node -e "const p=require('./package.json'); console.log(p.dependencies.next, p.devDependencies.typescript)"` — Expected: prints Next.js and TypeScript versions.

- [ ] **Step 3: Verify dev server starts**

```bash
npm run dev > dev.log 2>&1 &
until grep -q "Ready" dev.log; do sleep 1; done
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000
```

Expected: `200`. Then stop the server: `kill %1` (or kill the `next-server` process on Windows: `taskkill //F //IM node.exe` if the job handle is gone).

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js app with create-next-app"
```

---

### Task 2: Initialize shadcn/ui and add base primitives

**Files:**
- Create (by CLI): `components.json`, `src/lib/utils.ts`, `src/components/ui/button.tsx`, `src/components/ui/card.tsx`, `src/components/ui/input.tsx`, `src/components/ui/label.tsx`
- Modify (by CLI): `src/app/globals.css` (CSS variables)

**Interfaces:**
- Consumes: Task 1 scaffold (Tailwind v4 configured).
- Produces: `Button`, `Card`/`CardContent`/`CardDescription`/`CardHeader`/`CardTitle`, `Input`, `Label` from `@/components/ui/*`; `cn()` from `@/lib/utils` — used by all later UI tasks.

- [ ] **Step 1: Run shadcn init**

```bash
npx shadcn@latest init -y -b neutral
```

Expected: creates `components.json`, updates `src/app/globals.css` with CSS variables, installs dependencies (incl. `lucide-react`).

- [ ] **Step 2: Add primitives**

```bash
npx shadcn@latest add button card input label -y
```

Expected: creates the four component files in `src/components/ui/` and `src/lib/utils.ts`.

- [ ] **Step 3: Verify**

Run: `ls src/components/ui` — Expected: `button.tsx  card.tsx  input.tsx  label.tsx`
Run: `npm run lint` — Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: init shadcn/ui with base primitives"
```

---

### Task 3: Dashboard shell, overview page, and mock data

**Files:**
- Create: `src/types/index.ts`
- Create: `src/data/dashboard.ts`
- Create: `src/app/(dashboard)/layout.tsx`
- Create: `src/app/(dashboard)/page.tsx`
- Create: `src/components/dashboard/sidebar.tsx`
- Create: `src/components/dashboard/header.tsx`
- Modify: `src/app/layout.tsx` (metadata title only)

**Interfaces:**
- Consumes: shadcn primitives from Task 2.
- Produces: `DashboardStat` type; `dashboardStats: DashboardStat[]` from `@/data/dashboard`; `Sidebar` and `Header` components; `/dashboard` route (no auth yet — auth lands in Task 4–6). Task 5 modifies `Header` to add a sign-out button.

- [ ] **Step 1: Create shared types**

Create `src/types/index.ts`:

```ts
export interface DashboardStat {
  title: string;
  value: string;
  change: string;
}
```

- [ ] **Step 2: Create mock data**

Create `src/data/dashboard.ts`:

```ts
import type { DashboardStat } from "@/types";

export const dashboardStats: DashboardStat[] = [
  { title: "Total Revenue", value: "$45,231.89", change: "+20.1% from last month" },
  { title: "Active Users", value: "2,350", change: "+180 this week" },
  { title: "Open Orders", value: "573", change: "+12 since yesterday" },
  { title: "Conversion Rate", value: "3.2%", change: "+0.4% from last month" },
];
```

- [ ] **Step 3: Create sidebar**

Create `src/components/dashboard/sidebar.tsx`:

```tsx
import Link from "next/link";
import { LayoutDashboard } from "lucide-react";

export function Sidebar() {
  return (
    <aside className="hidden w-56 shrink-0 border-r bg-sidebar md:block">
      <div className="flex h-14 items-center border-b px-4 text-sm font-semibold">
        ds-tracker
      </div>
      <nav className="grid gap-1 p-2">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium bg-accent text-accent-foreground"
        >
          <LayoutDashboard className="h-4 w-4" />
          Overview
        </Link>
      </nav>
    </aside>
  );
}
```

- [ ] **Step 4: Create header**

Create `src/components/dashboard/header.tsx`:

```tsx
export function Header() {
  return (
    <header className="flex h-14 items-center justify-between border-b px-6">
      <h1 className="text-sm font-semibold">Dashboard</h1>
    </header>
  );
}
```

- [ ] **Step 5: Create dashboard layout**

Create `src/app/(dashboard)/layout.tsx`:

```tsx
import { Header } from "@/components/dashboard/header";
import { Sidebar } from "@/components/dashboard/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <Header />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Create overview page**

Create `src/app/(dashboard)/page.tsx`:

```tsx
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { dashboardStats } from "@/data/dashboard";

export default function DashboardPage() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {dashboardStats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">{stat.change}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
```

- [ ] **Step 7: Set app title**

In `src/app/layout.tsx`, change the `metadata` object's `title` from `"Create Next App"` to `"ds-tracker"`. Nothing else in the file changes.

- [ ] **Step 8: Verify the dashboard renders**

```bash
npm run dev > dev.log 2>&1 &
until grep -q "Ready" dev.log; do sleep 1; done
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/dashboard
curl -s http://localhost:3000/dashboard | grep -o "Total Revenue"
```

Expected: `200` then `Total Revenue`. Stop the server, then run `npm run lint` — Expected: no errors.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: add dashboard shell and overview with mock data"
```

---

### Task 4: Better Auth server setup (DB, instance, API route, env)

**Files:**
- Create: `src/db/schema.ts`
- Create: `src/db/index.ts`
- Create: `drizzle.config.ts`
- Create: `src/lib/auth.ts`
- Create: `src/app/api/auth/[...all]/route.ts`
- Create: `.env` (gitignored) and `.env.example`
- Modify: `next.config.ts` (add `serverExternalPackages`)
- Modify: `.gitignore` (add `*.db`)

**Interfaces:**
- Consumes: Task 1 scaffold.
- Produces: `auth` (Better Auth server instance) exported from `@/lib/auth`; API endpoints `POST/GET /api/auth/*`; SQLite DB file `sqlite.db` with tables `user`, `session`, `account`, `verification`; env vars `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`. Tasks 5–6 consume these.

- [ ] **Step 1: Install dependencies**

```bash
npm install better-auth better-sqlite3 drizzle-orm
npm install -D drizzle-kit @types/better-sqlite3
```

- [ ] **Step 2: Create DB schema**

Create `src/db/schema.ts`:

```ts
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull(),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: integer("access_token_expires_at", { mode: "timestamp" }),
  refreshTokenExpiresAt: integer("refresh_token_expires_at", { mode: "timestamp" }),
  scope: text("scope"),
  password: text("password"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }),
  updatedAt: integer("updated_at", { mode: "timestamp" }),
});
```

- [ ] **Step 3: Create DB client**

Create `src/db/index.ts`:

```ts
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

const sqlite = new Database("sqlite.db");
export const db = drizzle(sqlite, { schema });
```

- [ ] **Step 4: Create drizzle config**

Create `drizzle.config.ts`:

```ts
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/db/schema.ts",
  dbCredentials: {
    url: "sqlite.db",
  },
});
```

- [ ] **Step 5: Push schema to SQLite**

Run: `npx drizzle-kit push` — Expected: creates `sqlite.db` with the four tables, exit 0.

- [ ] **Step 6: Create Better Auth server instance**

Create `src/lib/auth.ts`:

```ts
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";
import * as schema from "@/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
  },
});
```

- [ ] **Step 7: Create API route handler**

Create `src/app/api/auth/[...all]/route.ts`:

```ts
import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { POST, GET } = toNextJsHandler(auth);
```

- [ ] **Step 8: Configure env vars**

Generate a secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` — copy the printed hex value.

Create `.env`:

```
BETTER_AUTH_SECRET=<generated hex value>
BETTER_AUTH_URL=http://localhost:3000
```

Create `.env.example`:

```
BETTER_AUTH_SECRET=replace-with-a-32-byte-random-hex
BETTER_AUTH_URL=http://localhost:3000
```

- [ ] **Step 9: Update next.config.ts**

Replace the contents of `next.config.ts` with:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],
};

export default nextConfig;
```

- [ ] **Step 10: Gitignore the DB file**

Append `*.db` (on its own line) to `.gitignore`.

- [ ] **Step 11: Verify sign-up endpoint works**

```bash
npm run dev > dev.log 2>&1 &
until grep -q "Ready" dev.log; do sleep 1; done
curl -s -X POST http://localhost:3000/api/auth/sign-up/email \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'
```

Expected: JSON response containing `"token"`. Stop the server. Run `npm run lint` — Expected: no errors.

- [ ] **Step 12: Commit**

```bash
git add -A
git commit -m "feat: add Better Auth with SQLite backend"
```

---

### Task 5: Auth client and sign-in/sign-up pages

**Files:**
- Create: `src/lib/auth-client.ts`
- Create: `src/components/auth/sign-in-form.tsx`
- Create: `src/components/auth/sign-up-form.tsx`
- Create: `src/app/(auth)/sign-in/page.tsx`
- Create: `src/app/(auth)/sign-up/page.tsx`
- Create: `src/components/dashboard/sign-out-button.tsx`
- Modify: `src/components/dashboard/header.tsx` (render `SignOutButton`)

**Interfaces:**
- Consumes: `auth` endpoints from Task 4; shadcn primitives from Task 2; `Header` from Task 3.
- Produces: `authClient` exported from `@/lib/auth-client`; `SignInForm` and `SignUpForm` from `@/components/auth/*`; `SignOutButton` component; `/sign-in` and `/sign-up` routes. Task 6 consumes these routes.

- [ ] **Step 1: Create the auth client**

Create `src/lib/auth-client.ts`:

```ts
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();
```

- [ ] **Step 2: Create sign-in form**

Create `src/components/auth/sign-in-form.tsx`:

```tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    await authClient.signIn.email(
      { email, password },
      {
        onSuccess: () => router.push("/dashboard"),
        onError: (ctx) => setError(ctx.error.message),
      },
    );
    setLoading(false);
  }

  return (
    <div className="flex min-h-svh items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Sign in</CardTitle>
          <CardDescription>
            Enter your email below to sign in to ds-tracker.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/sign-up" className="underline underline-offset-4">
              Sign up
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
```

- [ ] **Step 3: Create sign-up form**

Create `src/components/auth/sign-up-form.tsx`:

```tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SignUpForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    await authClient.signUp.email(
      { name, email, password },
      {
        onSuccess: () => router.push("/dashboard"),
        onError: (ctx) => setError(ctx.error.message),
      },
    );
    setLoading(false);
  }

  return (
    <div className="flex min-h-svh items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Create an account</CardTitle>
          <CardDescription>
            Enter your details below to create your ds-tracker account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={loading}>
              {loading ? "Signing up..." : "Sign up"}
            </Button>
          </form>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/sign-in" className="underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
```

- [ ] **Step 4: Create the auth pages as thin wrappers**

Create `src/app/(auth)/sign-in/page.tsx`:

```tsx
import { SignInForm } from "@/components/auth/sign-in-form";

export default function SignInPage() {
  return <SignInForm />;
}
```

Create `src/app/(auth)/sign-up/page.tsx`:

```tsx
import { SignUpForm } from "@/components/auth/sign-up-form";

export default function SignUpPage() {
  return <SignUpForm />;
}
```

- [ ] **Step 5: Create sign-out button**

Create `src/components/dashboard/sign-out-button.tsx`:

```tsx
"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  const router = useRouter();
  return (
    <Button
      variant="outline"
      onClick={() =>
        authClient.signOut().then(() => router.push("/sign-in"))
      }
    >
      Sign out
    </Button>
  );
}
```

- [ ] **Step 6: Add sign-out button to header**

Replace the contents of `src/components/dashboard/header.tsx` with:

```tsx
import { SignOutButton } from "@/components/dashboard/sign-out-button";

export function Header() {
  return (
    <header className="flex h-14 items-center justify-between border-b px-6">
      <h1 className="text-sm font-semibold">Dashboard</h1>
      <SignOutButton />
    </header>
  );
}
```

- [ ] **Step 7: Verify auth flow via HTTP**

```bash
npm run dev > dev.log 2>&1 &
until grep -q "Ready" dev.log; do sleep 1; done
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/sign-in
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/sign-up
curl -s -X POST http://localhost:3000/api/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}' | grep -o '"token":"[^"]*"'
```

Expected: two `200`s (sign-in, sign-up pages), then a `"token":"..."` line (account `test@example.com` exists from Task 4 Step 11; if the DB was recreated, sign up again first with the Task 4 command). Stop the server, run `npm run lint` — Expected: no errors.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: add sign-in, sign-up, and sign-out UI"
```

---

### Task 6: Route protection — middleware, landing redirect, dashboard check, auth redirect

**Files:**
- Create: `src/middleware.ts`
- Modify: `src/app/page.tsx` (replace scaffold content with redirect logic)
- Modify: `src/app/(dashboard)/layout.tsx` (add session check)
- Create: `src/app/(auth)/layout.tsx` (redirect signed-in users to `/dashboard`)

**Interfaces:**
- Consumes: `auth` from `@/lib/auth` (Task 4); routes from Tasks 3 and 5.
- Produces: final auth behavior per spec — `/dashboard/*` requires a valid session cookie (middleware); `/` redirects to `/dashboard` when signed in, `/sign-in` otherwise; signed-in users visiting `/sign-in` or `/sign-up` are redirected to `/dashboard`.

- [ ] **Step 1: Create middleware**

Create `src/middleware.ts`:

```ts
import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export async function middleware(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);
  if (!sessionCookie) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
```

- [ ] **Step 2: Replace the landing page with a redirect**

Replace the contents of `src/app/page.tsx` with:

```tsx
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) {
    redirect("/dashboard");
  }
  redirect("/sign-in");
}
```

- [ ] **Step 3: Add session check to dashboard layout**

Replace the contents of `src/app/(dashboard)/layout.tsx` with:

```tsx
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Header } from "@/components/dashboard/header";
import { Sidebar } from "@/components/dashboard/sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/sign-in");
  }
  return (
    <div className="flex min-h-svh">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <Header />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create (auth) layout redirecting signed-in users**

Create `src/app/(auth)/layout.tsx`:

```tsx
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) {
    redirect("/dashboard");
  }
  return children;
}
```

- [ ] **Step 5: Verify redirect behavior**

```bash
npm run dev > dev.log 2>&1 &
until grep -q "Ready" dev.log; do sleep 1; done
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" http://localhost:3000/
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" http://localhost:3000/dashboard
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}' | sed 's/.*"token":"\([^"]*\)".*/\1/')
curl -s -o /dev/null -w "%{http_code}\n" -H "Cookie: better-auth.session_token=$TOKEN" http://localhost:3000/dashboard
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" -H "Cookie: better-auth.session_token=$TOKEN" http://localhost:3000/sign-in
```

Expected in order: `/` → `307 http://localhost:3000/sign-in`; `/dashboard` without cookie → `307 http://localhost:3000/sign-in`; `/dashboard` with valid cookie → `200`; `/sign-in` with valid cookie → `307 http://localhost:3000/dashboard`. Stop the server, run `npm run lint` — Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: protect dashboard routes and wire up redirects"
```

---

### Task 7: Final verification

**Files:**
- Modify: only if verification surfaces problems (fix in place, then commit).

**Interfaces:**
- Consumes: everything from Tasks 1–6.

- [ ] **Step 1: Run lint and production build**

```bash
npm run lint
npm run build
```

Expected: both exit 0 with no errors. If `npm run build` fails (e.g. a native-module bundling issue), fix the root cause (typically `serverExternalPackages` in `next.config.ts` or a TypeScript error) and rerun both.

- [ ] **Step 2: Re-run the full auth flow against the production server**

```bash
npm run start > prod.log 2>&1 &
until grep -q "Ready" prod.log; do sleep 1; done
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" http://localhost:3000/
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/sign-in
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/sign-up
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" http://localhost:3000/dashboard
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}' | sed 's/.*"token":"\([^"]*\)".*/\1/')
curl -s -o /dev/null -w "%{http_code}\n" -H "Cookie: better-auth.session_token=$TOKEN" http://localhost:3000/dashboard
```

Expected: `/` → `307` to `/sign-in`; `/sign-in` → `200`; `/sign-up` → `200`; `/dashboard` unauthenticated → `307` to `/sign-in`; `/dashboard` authenticated → `200`. Stop the server. Also open `http://localhost:3000` in a browser and confirm sign-up → dashboard → sign-out works visually.

- [ ] **Step 3: Commit any fixes**

If Steps 1–2 required changes: `git add -A && git commit -m "fix: resolve issues found in final verification"`. If nothing changed, skip.

- [ ] **Step 4: Report**

Report: lint/build status, the redirect matrix observed, and the final commit hash.
