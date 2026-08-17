# Tempo Screens Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement all 16 screens from the Pencil design file into ds-tracker, matching the Tempo brand (fonts, tokens, layout), as UI backed by mock data.

**Architecture:** Tempo design tokens become CSS variables mapped onto shadcn/ui semantic tokens, so existing primitives (button, input, card) pick up the theme automatically. Design-specific components (AppShell, StatusPill, tables, kanban, dialogs) are built on top. Pages are server components reading mock data; interactive islands (dialogs, filters, search, theme toggle) are client components.

**Tech Stack:** Next.js 16.3.1 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui (radix-ui unified package), next-themes, lucide-react, next/font/google (Newsreader, Geist, Geist Mono), Better Auth (unchanged).

**Spec:** `docs/superpowers/specs/2026-08-17-tempo-screens-design.md` — the plan argues from the spec; executors read both. Exact copy strings, sizes, colors and per-screen layouts live in the spec's "Screens" section; this plan carries the code, interfaces, and file-level detail.

## Global Constraints

- **No test framework** in this phase (per spec): every task verifies with `npm run lint` and `npm run build`, plus a visual check in `npm run dev` (http://localhost:3000). A task is only done when lint + build pass.
- **Next.js 16 conventions** (verified against `node_modules/next/dist/docs/01-app/`): `params` and `searchParams` props are `Promise`s — always `await` them. Consult `01-app/03-api-reference/03-file-conventions/dynamic-routes.md` and `.../page.md` when writing dynamic routes. Use explicit prop types (existing code uses explicit `{ children: React.ReactNode }`).
- **Token naming in classes:** shadcn semantic utilities are used where mapped — strong Tempo accent = `text-primary`/`bg-primary` (or explicit `text-accent-strong`/`bg-accent-strong` utilities added in Task 1), soft accent = `bg-accent`/`text-accent` wait — use the explicit Tempo utilities below to avoid confusion: `bg-bg`, `bg-surface`, `bg-well`, `text-ink`, `text-ink-2`, `text-ink-muted`, `border-line`, `bg-line`, `text-accent-strong`, `bg-accent-soft`, `text-on-accent`, `text-sage`, `bg-sage-soft`, `text-danger`, `bg-danger-soft`, `rounded-md` (10px), `rounded-lg` (16px), `rounded-pill` (999px). Never hardcode Tempo hex values in components — always the utility class.
- **Typography:** headings use `font-heading` (Newsreader); micro-labels use `font-mono` uppercase ~11px with `tracking-wide` and `text-ink-muted`; body text uses default `font-sans` (Geist). All pixel sizes in the spec are exact — copy them (e.g. `text-[34px]`, `text-[14.5px]`).
- **Buttons:** shadcn `Button` — primary = `variant="default"` (accent), well button = `variant="secondary"` (well bg + ink text), icon buttons = `variant="ghost" size="icon"` with `text-ink-muted hover:text-ink`. Page-level action buttons get `className="h-9 px-3.5"`; dialog buttons `className="h-9 px-4"`. No changes to `button.tsx` needed.
- **Component reuse:** always reuse the shared components from Task 3 (`PageHeader`, `Field`, `WellInput`, `StatusPill`, `Avatar`, `Modal`, `ModalHeader`, `DataTable`, `Progress`, `Brand`, `Deco`, `NavLink`) — do not re-implement them per page.
- **Copy:** every user-visible string must match the spec exactly (including "…" ellipses and "—" em-dashes, e.g. "Acme Studio — Website refresh"). No invented copy.
- **Icons:** lucide-react names per spec (`timer`, `calendar-check`, `folder`, `chart-column`, `users`, `briefcase`, `file-text`, `settings`, `id-card`, `search`, `bell`, `download`, `plus`, `chevron-left/right/down`, `funnel`, `calendar`, `clock`, `x`, `pencil`, `trash-2`, `eye`, `key-round`, `mail`, `send`, `check`, `layout-grid`, `user-plus`, `folder-plus`, `arrow-right`, `arrow-up-down`, `circle-dot`, `file-check`, `file-check`, `sun`, `moon`).
- **Commits:** one commit per task with a `feat:` message ending in `Co-Authored-By: Claude <noreply@anthropic.com>` (use the existing repo message style).
- **dev.log is untracked junk** — never commit it. `.pencil-screens/` export directory is deleted in Task 11.
- **Files are UTF-8 with CRLF on Windows** — preserve; don't reformat whole files unrelated to the task.

## File Structure

```
src/
  app/
    layout.tsx                        M   fonts + ThemeProvider + "Tempo" metadata
    globals.css                       RW  Tempo tokens + shadcn mapping (Task 1)
    page.tsx                              keep (redirect hub)
    setup/                             N  UI-only invite screens (outside route groups)
      layout.tsx                           bg + Deco
      page.tsx                             09 · Set up account
      ready/page.tsx                       10 · Account ready
    (auth)/
      layout.tsx                       M   add bg + Deco
      sign-in/page.tsx                     unchanged wrapper
      sign-up/page.tsx                     unchanged wrapper
    (dashboard)/
      layout.tsx                       M   AppShell replaces Header/Sidebar
      dashboard/page.tsx               RW  02 · Time sheets
      employees/page.tsx               N   05 · Employees
      projects/page.tsx                N   11 · Projects
      projects/[id]/page.tsx           N   13 · Project detail (tabs via ?tab=)
      projects/[id]/not-found.tsx      N   unknown project id
  components/
    theme-provider.tsx                 N   next-themes wrapper
    theme-toggle.tsx                   N   sun/moon button
    brand.tsx                          N   Mark + "Tempo" wordmark
    deco.tsx                           N   Deco Sun + Deco Dust
    avatar.tsx                         N   initials avatar w/ tone variants
    status-pill.tsx                    N   dot+label pill w/ tone variants
    page-header.tsx                    N   title/subtitle/actions
    field.tsx                          N   Field (mono label) + WellInput
    progress.tsx                       N   track + fill
    week-chart.tsx                     N   7-day bar chart
    timeline.tsx                       N   milestone timeline
    data-table.tsx                     N   surface table shell
    modal.tsx                          N   dialog chrome (ModalHeader etc.)
    nav-link.tsx                       N   sidebar nav item (client)
    app-shell.tsx                      N   sidebar + top bar (client)
    user-menu.tsx                      N   sidebar user dropdown w/ sign out
    auth/sign-in-form.tsx              RW  01 design (Better Auth kept)
    auth/sign-up-form.tsx              M   restyle to Tempo
    dashboard/
      time-sheets/time-sheets-view.tsx N   02 page + dialogs (client)
      time-sheets/entries-table.tsx    N
      time-sheets/new-entry-dialog.tsx N   03
      time-sheets/delete-entry-dialog.tsx N 04
      employees/employees-view.tsx     N   05 page + dialogs (client)
      employees/employees-table.tsx    N
      employees/new-employee-dialog.tsx N  06
      employees/edit-employee-dialog.tsx N 07
      employees/invite-sent-dialog.tsx N   08
      projects/projects-view.tsx       N   11 page + dialog (client)
      projects/projects-table.tsx      N
      projects/new-project-dialog.tsx  N   12
      projects/project-detail-view.tsx N   13 page body (server-compatible)
      projects/contributors-card.tsx   N
      projects/approvals-card.tsx      N
      projects/project-tabs.tsx        N   ?tab= nav
      tasks/task-board.tsx             N   14 board (server props, static cards)
      tasks/task-detail-dialog.tsx     N   15
      tasks/edit-task-dialog.tsx       N   16
    ui/                                 A   dialog, checkbox, textarea, dropdown-menu (shadcn CLI)
  data/
    entries.ts                         N   week entries + summary
    employees.ts                       N   6 employees
    projects.ts                        N   5 projects + website-refresh detail
    tasks.ts                           N   9 tasks + tsk-104 detail
    approvals.ts                       N   approval chain + requests (folded into projects.ts? NO — keep separate)
  types/index.ts                       M   Entry, Employee, Project, Task, Comment, etc.
```

Deleted in this plan: `src/components/dashboard/sidebar.tsx`, `header.tsx`, `sign-out-button.tsx` (Task 4), `src/data/dashboard.ts` (Task 11), `.pencil-screens/` (Task 11).

---

### Task 1: Theme foundation — tokens, fonts, next-themes

**Files:**
- Modify: `package.json` (add `next-themes`)
- Rewrite: `src/app/globals.css`
- Modify: `src/app/layout.tsx`
- Create: `src/components/theme-provider.tsx`, `src/components/theme-toggle.tsx`

**Interfaces:**
- Consumes: nothing (first task).
- Produces: CSS utilities listed in Global Constraints (`bg-surface`, `text-ink-2`, `rounded-pill`, `font-heading`, `font-mono`, `bg-accent-soft`, `text-accent-strong`, `bg-sage-soft`, `text-sage`, `bg-danger-soft`, `text-danger`, `bg-tone-slate`, `text-tone-slate-ink`, `bg-tone-neutral`, `text-tone-neutral-ink`); `<ThemeProvider>` (default export, wraps children); `<ThemeToggle />` (button that toggles light/dark via `useTheme` from next-themes).

- [ ] **Step 1: Install next-themes**

Run: `npm install next-themes`
Expected: package.json gains `"next-themes": "^0.4.x"`.

- [ ] **Step 2: Rewrite `src/app/globals.css`**

Replace the entire file content with:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-background: var(--bg);
  --color-foreground: var(--ink);
  --color-card: var(--surface);
  --color-card-foreground: var(--ink);
  --color-popover: var(--surface);
  --color-popover-foreground: var(--ink);
  --color-primary: var(--accent);
  --color-primary-foreground: var(--on-accent);
  --color-secondary: var(--well);
  --color-secondary-foreground: var(--ink);
  --color-muted: var(--well);
  --color-muted-foreground: var(--ink-2);
  --color-accent: var(--accent-soft);
  --color-accent-foreground: var(--accent);
  --color-destructive: var(--danger);
  --color-border: var(--line);
  --color-input: var(--line);
  --color-ring: var(--accent);
  --color-sidebar: var(--surface);
  --color-sidebar-foreground: var(--ink);
  --color-sidebar-primary: var(--accent);
  --color-sidebar-primary-foreground: var(--on-accent);
  --color-sidebar-accent: var(--accent-soft);
  --color-sidebar-accent-foreground: var(--accent);
  --color-sidebar-border: var(--line);
  --color-sidebar-ring: var(--accent);
  --color-chart-1: var(--accent);
  --color-chart-2: var(--sage);
  --color-chart-3: var(--danger);
  --color-chart-4: var(--ink-muted);
  --color-chart-5: var(--ink-2);
  /* Tempo tokens as direct utilities */
  --color-bg: var(--bg);
  --color-surface: var(--surface);
  --color-well: var(--well);
  --color-ink: var(--ink);
  --color-ink-2: var(--ink-2);
  --color-ink-muted: var(--ink-muted);
  --color-line: var(--line);
  --color-accent-strong: var(--accent);
  --color-accent-soft: var(--accent-soft);
  --color-on-accent: var(--on-accent);
  --color-sage: var(--sage);
  --color-sage-soft: var(--sage-soft);
  --color-danger: var(--danger);
  --color-danger-soft: var(--danger-soft);
  --color-tone-slate: var(--tone-slate);
  --color-tone-slate-ink: var(--tone-slate-ink);
  --color-tone-neutral: var(--tone-neutral);
  --color-tone-neutral-ink: var(--tone-neutral-ink);
  --font-sans: var(--font-geist);
  --font-mono: var(--font-geist-mono);
  --font-heading: var(--font-newsreader);
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-xl: 20px;
  --radius-2xl: 24px;
  --radius-3xl: 32px;
  --radius-4xl: 40px;
  --radius-pill: 999px;
}

:root {
  --radius: 10px;
  --bg: #f4ede2;
  --surface: #fffcf6;
  --well: #f6efe1;
  --ink: #2c261e;
  --ink-2: #6f6555;
  --ink-muted: #a3977f;
  --line: #e3d9c6;
  --accent: #ae5a2c;
  --accent-soft: #f2dfd0;
  --on-accent: #fff6ec;
  --sage: #55795f;
  --sage-soft: #e0e9de;
  --danger: #b23f2a;
  --danger-soft: #f3dcd5;
  --tone-slate: #dce4ea;
  --tone-slate-ink: #5b7488;
  --tone-neutral: #e3d8c8;
  --tone-neutral-ink: #7a6a55;
}

.dark {
  --bg: #171310;
  --surface: #221c16;
  --well: #2a2319;
  --ink: #f0e7d9;
  --ink-2: #b5a891;
  --ink-muted: #7c6f5c;
  --line: #3b3225;
  --accent: #d98758;
  --accent-soft: #3e271a;
  --on-accent: #2b170a;
  --sage: #9fc6a7;
  --sage-soft: #263528;
  --danger: #e08a74;
  --danger-soft: #3d241c;
  --tone-slate: #2a3640;
  --tone-slate-ink: #9db4c5;
  --tone-neutral: #3a322a;
  --tone-neutral-ink: #c4b39c;
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
  html {
    @apply font-sans;
  }
}
```

- [ ] **Step 3: Rewrite `src/app/layout.tsx`**

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Tempo", template: "%s · Tempo" },
  description: "Track time across projects with Tempo",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geist.variable} ${geistMono.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
```

Note: the old layout used the global `LayoutProps<"/">` type; the explicit type above is equally valid.

- [ ] **Step 4: Create `src/components/theme-provider.tsx`**

```tsx
"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
      {children}
    </NextThemesProvider>
  );
}
```

- [ ] **Step 5: Create `src/components/theme-toggle.tsx`**

```tsx
"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      className="text-ink-2 hover:text-ink"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="Toggle theme"
    >
      <Sun className="hidden size-[18px] dark:block" />
      <Moon className="size-[18px] dark:hidden" />
    </Button>
  );
}
```

- [ ] **Step 6: Verify**

Run: `npm run lint` → clean.
Run: `npm run build` → succeeds.
Run: `npm run dev`, open http://localhost:3000/sign-in → page still renders (sign-in form now on cream bg `#F4EDE2`). Toggle isn't visible yet (top bar comes in Task 4) — verify dark mode by adding `class="dark"` to `<html>` in devtools: colors should flip to the dark palette.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json src/app/globals.css src/app/layout.tsx src/components/theme-provider.tsx src/components/theme-toggle.tsx
git commit -m "feat: add Tempo design tokens, fonts, and dark mode toggle"
```

---

### Task 2: Types and mock data

**Files:**
- Modify: `src/types/index.ts`
- Create: `src/data/entries.ts`, `src/data/employees.ts`, `src/data/projects.ts`, `src/data/tasks.ts`, `src/data/approvals.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: types `Entry`, `EntryStatus`, `Employee`, `EmployeeStatus`, `Role`, `AvatarTone`, `Project`, `ProjectStatus`, `Milestone`, `Contributor`, `ApprovalRequest`, `Task`, `TaskPriority`, `ColumnId`, `Comment`, `ProjectDetail`; data exports `entries`, `weekSummary` (from entries.ts), `employees`, `projects`, `projectDetail`, `tasks`, `taskDetail` (tsk-104), `comments` (in tasks.ts), `approvalChain`, `approvalRequests` (in approvals.ts). All later tasks consume these exact names.

- [ ] **Step 1: Extend `src/types/index.ts`** (keep any existing exports; append these)

```ts
export type AvatarTone = "accent" | "sage" | "slate" | "danger" | "neutral";

export interface AvatarRef {
  initials: string;
  tone: AvatarTone;
}

export type EntryStatus = "Submitted" | "Approved" | "Draft";

export interface Entry {
  id: string;
  date: string;          // "Mon, Oct 14"
  project: string;
  description: string;
  hours: string;         // "8.0 h"
  span: string;          // "09:00 – 17:00"
  status: EntryStatus;
}

export type Role = "Admin" | "Manager" | "Member";
export type EmployeeStatus = "Active" | "Invited" | "Suspended";

export interface Employee extends AvatarRef {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: EmployeeStatus;
  lastActive: string;    // "Today", "Yesterday", "—", …
}

export type ProjectStatus = "On track" | "At risk" | "On hold" | "Planned";

export interface Project {
  id: string;            // URL slug, e.g. "website-refresh"
  name: string;          // "Website refresh"
  client: string;        // "Acme Studio"
  fullTitle: string;     // "Acme Studio — Website refresh"
  dates: string;         // "Oct 14 – Dec 20"
  progress: number;      // 0–100
  team: AvatarRef[];
  teamMore: string;      // "+2"
  status: ProjectStatus;
}

export type MilestoneState = "done" | "current" | "upcoming";

export interface Milestone {
  name: string;
  date: string;
  state: MilestoneState;
}

export interface Contributor extends AvatarRef {
  name: string;
  role: string;
  hours: string;         // "38.5 h"
}

export type ApprovalState = "pending" | "approved";

export interface ApprovalRequest {
  id: string;
  title: string;         // "Time sheet · Week 42"
  sub: string;           // "Jonas Weber · submitted Oct 19"
  hours: string;
  state: ApprovalState;
}

export interface ProjectDetail extends Project {
  description: string;
  manager: string;
  deadline: string;      // "Dec 20, 2024"
  weeksLeft: string;     // "6 weeks left"
  tasksDone: number;
  tasksTotal: number;
  range: string;         // "Oct 14 – Dec 20, 2024 · 10 weeks"
  milestones: Milestone[];
  contributors: Contributor[];
  approvalsStatus: string;          // "Awaiting manager review"
  approvalChain: string[];          // ["Submitted","Coordinator","Manager","Archived"]
  approvalCurrent: number;          // index of current step
  approvalRequests: ApprovalRequest[];
}

export type TaskPriority = "High" | "Medium" | "Low";
export type ColumnId = "backlog" | "todo" | "in-progress" | "done";

export interface Task {
  id: string;            // "tsk-104"
  title: string;
  priority: TaskPriority;
  due: string;           // "Due Nov 18"
  pic: string;           // "Jonas W."
  picRef: AvatarRef;
  teamSize: number;      // 2 → "2 members"
  column: ColumnId;
}

export interface Comment extends AvatarRef {
  author: string;
  time: string;          // "2 h ago"
  text: string;
}

export interface TaskDetail extends Task {
  status: string;        // "In progress"
  created: string;       // "Nov 12"
  dueFull: string;       // "Nov 18, 2024"
  description: string;
  comments: Comment[];
  team: { ref: AvatarRef; name: string; role: string; isPic: boolean; selected: boolean }[];
}
```

- [ ] **Step 2: Create `src/data/entries.ts`**

```ts
import type { Entry } from "@/types";

export const entries: Entry[] = [
  { id: "e1", date: "Mon, Oct 14", project: "Acme Studio — Website refresh", description: "Wireframes and homepage copy", hours: "8.0 h", span: "09:00 – 17:00", status: "Submitted" },
  { id: "e2", date: "Tue, Oct 15", project: "Acme Studio — Website refresh", description: "Hero illustration review", hours: "8.5 h", span: "09:00 – 17:30", status: "Approved" },
  { id: "e3", date: "Tue, Oct 15", project: "Northwind — Brand audit", description: "Competitor research notes", hours: "1.0 h", span: "10:00 – 11:00", status: "Draft" },
  { id: "e4", date: "Wed, Oct 16", project: "Acme Studio — Website refresh", description: "Component build-out", hours: "8.0 h", span: "09:00 – 17:00", status: "Submitted" },
  { id: "e5", date: "Thu, Oct 17", project: "Fern & Field — Packaging", description: "Label concepts, round two", hours: "6.0 h", span: "13:00 – 19:00", status: "Draft" },
  { id: "e6", date: "Fri, Oct 18", project: "Fern & Field — Packaging", description: "Vendor call + print specs", hours: "4.0 h", span: "14:00 – 18:00", status: "Draft" },
];

export const weekSummary = {
  caption: "TOTAL THIS WEEK",
  total: "35.5 h",
  sub: "5 days logged · 2 submitted",
  period: "October 14 – 20, 2024",
  hours: [8, 9.5, 8, 6, 4, 0, 0], // M T W T F S S — Thursday (index 3) is the active day
  count: "6 entries",
  totalLabel: "35.5 h total",
};
```

- [ ] **Step 3: Create `src/data/employees.ts`**

```ts
import type { Employee } from "@/types";

export const employees: Employee[] = [
  { id: "ada", name: "Ada Monroe", email: "ada@studio.co", role: "Admin", status: "Active", lastActive: "Today", initials: "AM", tone: "accent" },
  { id: "jonas", name: "Jonas Weber", email: "jonas@studio.co", role: "Manager", status: "Active", lastActive: "Yesterday", initials: "JW", tone: "sage" },
  { id: "priya", name: "Priya Nair", email: "priya@studio.co", role: "Member", status: "Active", lastActive: "2 days ago", initials: "PN", tone: "slate" },
  { id: "lena", name: "Lena Fischer", email: "lena@studio.co", role: "Manager", status: "Active", lastActive: "1 hour ago", initials: "LF", tone: "sage" },
  { id: "tom", name: "Tom Hargreaves", email: "tom@studio.co", role: "Member", status: "Invited", lastActive: "—", initials: "TH", tone: "accent" },
  { id: "diego", name: "Diego Santos", email: "diego@studio.co", role: "Member", status: "Suspended", lastActive: "3 weeks ago", initials: "DS", tone: "danger" },
];
```

- [ ] **Step 4: Create `src/data/projects.ts`**

```ts
import type { Project, ProjectDetail } from "@/types";

export const projects: Project[] = [
  { id: "website-refresh", name: "Website refresh", client: "Acme Studio", fullTitle: "Acme Studio — Website refresh", dates: "Oct 14 – Dec 20", progress: 45, team: [{ initials: "AM", tone: "accent" }, { initials: "JW", tone: "sage" }, { initials: "PN", tone: "slate" }], teamMore: "+2", status: "On track" },
  { id: "brand-audit", name: "Brand audit", client: "Northwind Co.", fullTitle: "Northwind — Brand audit", dates: "Oct 7 – Oct 25", progress: 80, team: [{ initials: "AM", tone: "accent" }, { initials: "JW", tone: "sage" }], teamMore: "+1", status: "On track" },
  { id: "packaging", name: "Packaging", client: "Fern & Field", fullTitle: "Fern & Field — Packaging", dates: "Oct 21 – Nov 29", progress: 25, team: [{ initials: "AM", tone: "accent" }, { initials: "JW", tone: "sage" }, { initials: "PN", tone: "slate" }], teamMore: "+1", status: "At risk" },
  { id: "mobile-app", name: "Mobile app", client: "Harbor Labs", fullTitle: "Harbor — Mobile app", dates: "Sep 2 – Dec 12", progress: 70, team: [{ initials: "AM", tone: "accent" }, { initials: "JW", tone: "sage" }, { initials: "PN", tone: "slate" }], teamMore: "+3", status: "On hold" },
  { id: "design-system", name: "Design system", client: "Atlas Corp", fullTitle: "Atlas — Design system", dates: "Nov 4 – Feb 7", progress: 10, team: [{ initials: "AM", tone: "accent" }, { initials: "JW", tone: "sage" }], teamMore: "+2", status: "Planned" },
];

export const projectDetail: ProjectDetail = {
  ...projects[0],
  description: "Acme Studio — refresh the website, new pages, brand updates, and a component library.",
  manager: "Jonas Weber",
  deadline: "Dec 20, 2024",
  weeksLeft: "6 weeks left",
  tasksDone: 12,
  tasksTotal: 26,
  range: "Oct 14 – Dec 20, 2024 · 10 weeks",
  milestones: [
    { name: "Kickoff", date: "Oct 14", state: "done" },
    { name: "Design", date: "Nov 1", state: "done" },
    { name: "Build", date: "Nov 15", state: "current" },
    { name: "Launch", date: "Dec 20", state: "upcoming" },
  ],
  contributors: [
    { name: "Ada Monroe", role: "Admin", hours: "12 h", initials: "AM", tone: "accent" },
    { name: "Jonas Weber", role: "Project manager", hours: "38.5 h", initials: "JW", tone: "sage" },
    { name: "Priya Nair", role: "Member", hours: "21 h", initials: "PN", tone: "slate" },
  ],
  approvalsStatus: "Awaiting manager review",
  approvalChain: ["Submitted", "Coordinator", "Manager", "Archived"],
  approvalCurrent: 2,
  approvalRequests: [
    { id: "r1", title: "Time sheet · Week 42", sub: "Jonas Weber · submitted Oct 19", hours: "38.5 h", state: "pending" },
    { id: "r2", title: "Time sheet · Week 41", sub: "Priya Nair · approved Oct 18", hours: "38.5 h", state: "approved" },
  ],
};
```

- [ ] **Step 5: Create `src/data/tasks.ts`**

```ts
import type { Task, TaskDetail } from "@/types";

export const tasks: Task[] = [
  { id: "tsk-101", title: "Mobile homepage polish", priority: "Medium", due: "Due Dec 2", pic: "Priya N.", picRef: { initials: "PN", tone: "slate" }, teamSize: 2, column: "backlog" },
  { id: "tsk-102", title: "Print spec review", priority: "Low", due: "Due Dec 10", pic: "Lena F.", picRef: { initials: "LF", tone: "danger" }, teamSize: 1, column: "backlog" },
  { id: "tsk-103", title: "Component library docs", priority: "Medium", due: "Due Nov 22", pic: "Jonas W.", picRef: { initials: "JW", tone: "sage" }, teamSize: 3, column: "todo" },
  { id: "tsk-105", title: "Hero animation", priority: "High", due: "Due Nov 25", pic: "Ada M.", picRef: { initials: "AM", tone: "accent" }, teamSize: 2, column: "todo" },
  { id: "tsk-104", title: "Wireframe v2", priority: "High", due: "Due Nov 18", pic: "Jonas W.", picRef: { initials: "JW", tone: "sage" }, teamSize: 2, column: "in-progress" },
  { id: "tsk-106", title: "Brand illustration set", priority: "High", due: "Due Nov 20", pic: "Ada M.", picRef: { initials: "AM", tone: "accent" }, teamSize: 3, column: "in-progress" },
  { id: "tsk-107", title: "Copywriting pass", priority: "Medium", due: "Due Nov 19", pic: "Priya N.", picRef: { initials: "PN", tone: "slate" }, teamSize: 1, column: "in-progress" },
  { id: "tsk-108", title: "Project kickoff", priority: "Low", due: "Due Oct 14", pic: "Ada M.", picRef: { initials: "AM", tone: "accent" }, teamSize: 4, column: "done" },
  { id: "tsk-109", title: "Design audit", priority: "Medium", due: "Due Oct 28", pic: "Jonas W.", picRef: { initials: "JW", tone: "sage" }, teamSize: 2, column: "done" },
];

export const taskDetail: TaskDetail = {
  ...tasks.find((t) => t.id === "tsk-104")!,
  status: "In progress",
  created: "Nov 12",
  dueFull: "Nov 18, 2024",
  description: "Second pass on the homepage wireframes — incorporate the client feedback from the review call.",
  comments: [
    { author: "Jonas Weber", initials: "JW", tone: "sage", time: "2 h ago", text: "Second pass done — feedback incorporated. Ready for review." },
    { author: "Ada Monroe", initials: "AM", tone: "accent", time: "1 h ago", text: "Looks solid. Moving to build after sign-off." },
  ],
  team: [
    { ref: { initials: "JW", tone: "sage" }, name: "Jonas Weber", role: "Manager", isPic: true, selected: true },
    { ref: { initials: "PN", tone: "slate" }, name: "Priya Nair", role: "Member", isPic: false, selected: true },
    { ref: { initials: "AM", tone: "accent" }, name: "Ada Monroe", role: "Admin", isPic: false, selected: false },
    { ref: { initials: "LF", tone: "danger" }, name: "Lena Fischer", role: "Member", isPic: false, selected: false },
    { ref: { initials: "DS", tone: "neutral" }, name: "Diego Santos", role: "Member", isPic: false, selected: false },
  ],
};
```

- [ ] **Step 6: Create `src/data/approvals.ts`**

```ts
// Approval chain + requests are also exported via projectDetail (src/data/projects.ts);
// this module is the single source for the chain metadata used by approvals-card.tsx.
import type { ApprovalRequest } from "@/types";
import { projectDetail } from "@/data/projects";

export const approvalChain = projectDetail.approvalChain;
export const approvalCurrent = projectDetail.approvalCurrent;
export const approvalRequests: ApprovalRequest[] = projectDetail.approvalRequests;
```

- [ ] **Step 7: Verify**

Run: `npm run lint` → clean. Run: `npm run build` → succeeds (unused-module warnings are OK; modules get consumed from Task 3 on — if ESLint errors on unused exports, they don't: exported symbols are not flagged).

- [ ] **Step 8: Commit**

```bash
git add src/types/index.ts src/data/entries.ts src/data/employees.ts src/data/projects.ts src/data/tasks.ts src/data/approvals.ts
git commit -m "feat: add Tempo domain types and mock data"
```

---

### Task 3: Shared UI components

**Files:**
- Create: `src/components/brand.tsx`, `src/components/deco.tsx`, `src/components/avatar.tsx`, `src/components/status-pill.tsx`, `src/components/page-header.tsx`, `src/components/field.tsx`, `src/components/progress.tsx`, `src/components/week-chart.tsx`, `src/components/timeline.tsx`, `src/components/data-table.tsx`, `src/components/modal.tsx`, `src/components/nav-link.tsx`
- Add via shadcn CLI: `dialog`, `checkbox`, `textarea`, `dropdown-menu` (into `src/components/ui/`)

**Interfaces:**
- Consumes: Task 1 utilities; Task 2 types.
- Produces (exact signatures, used by all later tasks):

```ts
// brand.tsx
export function Brand({ size = "lg" }: { size?: "lg" | "sm" }): JSX.Element
// deco.tsx
export function Deco(): JSX.Element
// avatar.tsx
export function Avatar({ initials, tone, size = 34, className }: { initials: string; tone: AvatarTone; size?: number; className?: string }): JSX.Element
// status-pill.tsx
export function StatusPill({ status, tone }: { status: string; tone: "sage" | "accent" | "danger" | "neutral" }): JSX.Element
export function statusTone(status: string): "sage" | "accent" | "danger" | "neutral"
// page-header.tsx
export function PageHeader({ title, subtitle, actions }: { title: string; subtitle: string; actions?: React.ReactNode }): JSX.Element
// field.tsx
export function Field({ label, hint, className, children }: { label: string; hint?: React.ReactNode; className?: string; children: React.ReactNode }): JSX.Element
export function WellInput({ className, ...props }: React.ComponentProps<"input">): JSX.Element
export function WellTextarea({ className, ...props }: React.ComponentProps<"textarea">): JSX.Element
// progress.tsx
export function Progress({ pct, tone = "accent", className }: { pct: number; tone?: "accent" | "sage" | "danger"; className?: string }): JSX.Element
// week-chart.tsx
export function WeekChart({ hours, activeIndex = 3 }: { hours: number[]; activeIndex?: number }): JSX.Element
// timeline.tsx
export function Timeline({ milestones }: { milestones: Milestone[] }): JSX.Element
// data-table.tsx
export function DataTable({ headers, footerLeft, footerRight, children }: { headers: React.ReactNode[]; footerLeft: string; footerRight: string; children: React.ReactNode }): JSX.Element
// modal.tsx
export function Modal({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: React.ReactNode }): JSX.Element
export function ModalHeader({ title, onClose }: { title: string; onClose: () => void }): JSX.Element
export function ModalFooter({ children }: { children: React.ReactNode }): JSX.Element
// nav-link.tsx
export function NavLink({ href, icon: Icon, label, disabled }: { href: string; icon: LucideIcon; label: string; disabled?: boolean }): JSX.Element
```

- [ ] **Step 1: Add shadcn components**

Run: `npx shadcn@latest add dialog checkbox textarea dropdown-menu`
Expected: creates `src/components/ui/dialog.tsx`, `checkbox.tsx`, `textarea.tsx`, `dropdown-menu.tsx` (importing from `radix-ui` unified package, matching existing `button.tsx` style).

- [ ] **Step 2: Create `src/components/brand.tsx`**

```tsx
import { Timer } from "lucide-react";
import { cn } from "@/lib/utils";

export function Brand({ size = "lg" }: { size?: "lg" | "sm" }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={cn(
          "flex items-center justify-center rounded-md bg-accent-soft",
          size === "lg" ? "size-8" : "size-[34px]",
        )}
      >
        <Timer className={cn("text-accent-strong", size === "lg" ? "size-4" : "size-[17px]")} />
      </div>
      <span className={cn("font-heading font-semibold text-ink", size === "lg" ? "text-[22px]" : "text-2xl")}>
        Tempo
      </span>
    </div>
  );
}
```

- [ ] **Step 3: Create `src/components/deco.tsx`**

```tsx
export function Deco() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-40 -top-40 size-[540px] rounded-full bg-accent-soft" />
      <div className="absolute -right-24 bottom-0 size-[330px] rounded-full bg-tone-slate" />
    </div>
  );
}
```

- [ ] **Step 4: Create `src/components/avatar.tsx`**

```tsx
import type { AvatarTone } from "@/types";
import { cn } from "@/lib/utils";

const TONES: Record<AvatarTone, string> = {
  accent: "bg-accent-soft text-accent-strong",
  sage: "bg-sage-soft text-sage",
  slate: "bg-tone-slate text-tone-slate-ink",
  danger: "bg-danger-soft text-danger",
  neutral: "bg-tone-neutral text-tone-neutral-ink",
};

export function Avatar({
  initials,
  tone,
  size = 34,
  className,
}: {
  initials: string;
  tone: AvatarTone;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-medium",
        TONES[tone],
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
    >
      {initials}
    </span>
  );
}
```

- [ ] **Step 5: Create `src/components/status-pill.tsx`**

```tsx
import { cn } from "@/lib/utils";

type Tone = "sage" | "accent" | "danger" | "neutral";

const TONES: Record<Tone, { wrap: string; dot: string; text: string }> = {
  sage: { wrap: "bg-sage-soft", dot: "bg-sage", text: "text-sage" },
  accent: { wrap: "bg-accent-soft", dot: "bg-accent-strong", text: "text-accent-strong" },
  danger: { wrap: "bg-danger-soft", dot: "bg-danger", text: "text-danger" },
  neutral: { wrap: "bg-well", dot: "bg-ink-2", text: "text-ink-muted" },
};

/** Maps a design status string to its pill tone. */
export function statusTone(status: string): Tone {
  switch (status) {
    case "Approved":
    case "Active":
    case "On track":
      return "sage";
    case "Submitted":
    case "Invited":
    case "Planned":
      return "accent";
    case "Suspended":
    case "At risk":
      return "danger";
    default:
      return "neutral"; // Draft, On hold
  }
}

export function StatusPill({ status, tone }: { status: string; tone: Tone }) {
  const t = TONES[tone];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-[11.5px] font-medium", t.wrap)}>
      <span className={cn("size-1.5 rounded-full", t.dot)} />
      <span className={t.text}>{status}</span>
    </span>
  );
}
```

- [ ] **Step 6: Create `src/components/page-header.tsx`**

```tsx
export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-6">
      <div className="grid gap-1">
        <h1 className="font-heading text-[34px] font-semibold leading-tight text-ink">{title}</h1>
        <p className="text-[14.5px] text-ink-2">{subtitle}</p>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
```

- [ ] **Step 7: Create `src/components/field.tsx`**

```tsx
import { cn } from "@/lib/utils";

export function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">{label}</span>
        {hint && <span className="font-mono text-[11px] text-ink-muted">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

const wellClasses =
  "flex w-full items-center rounded-md border-0 bg-well px-3 text-sm text-ink outline-none placeholder:text-ink-muted focus-visible:ring-2 focus-visible:ring-ring/50";

export function WellInput({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(wellClasses, "h-10", className)} {...props} />;
}

export function WellTextarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(wellClasses, "min-h-[80px] py-2.5", className)} {...props} />;
}
```

- [ ] **Step 8: Create `src/components/progress.tsx`**

```tsx
import { cn } from "@/lib/utils";

const FILL = {
  accent: "bg-accent-strong",
  sage: "bg-sage",
  danger: "bg-danger",
};

export function Progress({
  pct,
  tone = "accent",
  className,
}: {
  pct: number;
  tone?: "accent" | "sage" | "danger";
  className?: string;
}) {
  return (
    <div className={cn("h-1.5 w-[80px] overflow-hidden rounded-pill bg-well", className)}>
      <div className={cn("h-full rounded-pill", FILL[tone])} style={{ width: `${pct}%` }} />
    </div>
  );
}
```

- [ ] **Step 9: Create `src/components/week-chart.tsx`**

```tsx
import { cn } from "@/lib/utils";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

export function WeekChart({ hours, activeIndex = 3 }: { hours: number[]; activeIndex?: number }) {
  return (
    <div className="flex h-[112px] items-end gap-3">
      {hours.map((h, i) => (
        <div key={i} className="flex h-full w-5 flex-col items-center justify-end gap-1.5">
          {h === 0 ? (
            <div className="h-1 w-5 rounded-pill bg-line" />
          ) : (
            <div
              className={cn("w-5 rounded-t-md", i === activeIndex ? "bg-accent-strong" : "bg-accent-soft")}
              style={{ height: h * 9.5 }}
            />
          )}
          <span className={cn("font-mono text-[11px]", i === activeIndex ? "text-accent-strong" : "text-ink-muted")}>
            {DAYS[i]}
          </span>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 10: Create `src/components/timeline.tsx`**

```tsx
import type { Milestone } from "@/types";
import { cn } from "@/lib/utils";

const DOT = {
  done: "bg-sage",
  current: "bg-accent-strong",
  upcoming: "bg-line",
};

export function Timeline({ milestones }: { milestones: Milestone[] }) {
  return (
    <div className="grid gap-4">
      <div className="h-0.5 w-full bg-line" />
      <div className="flex items-start justify-between">
        {milestones.map((m) => (
          <div key={m.name} className="grid gap-1.5">
            <div className="flex items-center gap-2">
              <span className={cn("size-3 rounded-full", DOT[m.state])} />
              <span className={cn("text-[13px]", m.state === "upcoming" ? "text-ink-2" : "text-ink")}>{m.name}</span>
            </div>
            <span className={cn("pl-5 font-mono text-[11px]", m.state === "current" ? "text-accent-strong" : "text-ink-muted")}>
              {m.date}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 11: Create `src/components/data-table.tsx`**

```tsx
export function DataTable({
  headers,
  footerLeft,
  footerRight,
  children,
}: {
  headers: React.ReactNode[];
  footerLeft: string;
  footerRight: string;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-lg bg-surface">
      <div className="flex items-center gap-4 border-b border-line px-5 py-3">
        {headers.map((h, i) => (
          <div key={i} className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">
            {h}
          </div>
        ))}
      </div>
      <div className="divide-y divide-line">{children}</div>
      <div className="flex items-center justify-between border-t border-line px-5 py-3 font-mono text-[11px]">
        <span className="text-ink-muted">{footerLeft}</span>
        <span className="text-ink-2">{footerRight}</span>
      </div>
    </div>
  );
}
```

Note: column widths are set by the header elements passed by each table (e.g. `<span className="w-[140px]">DATE</span>`); rows must use matching widths — each table component in Tasks 5–7 does this.

- [ ] **Step 12: Create `src/components/modal.tsx`**

```tsx
"use client";

import { X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function Modal({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] gap-0 overflow-y-auto rounded-lg border-0 bg-surface p-0 text-ink shadow-2xl">
        <DialogHeader className="sr-only">
          <DialogTitle>Dialog</DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export function ModalHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4 px-6 pt-6 pb-5">
      <h2 className="font-heading text-[26px] font-semibold text-ink">{title}</h2>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="flex size-[34px] shrink-0 items-center justify-center rounded-md bg-well text-ink-2 transition-colors hover:text-ink"
      >
        <X className="size-[15px]" />
      </button>
    </div>
  );
}

export function ModalFooter({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-end gap-2 border-t border-line px-6 py-4">{children}</div>
  );
}
```

Note: after `npx shadcn@latest add dialog`, if `DialogContent` renders its own built-in close button, add `[&>button:last-child]:hidden` to the DialogContent className so only ModalHeader's close shows. Check the generated file and adjust.

- [ ] **Step 13: Create `src/components/nav-link.tsx`**

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function NavLink({
  href,
  icon: Icon,
  label,
  disabled,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  disabled?: boolean;
}) {
  const pathname = usePathname();
  const active = !disabled && (pathname === href || pathname.startsWith(href + "/"));

  if (disabled) {
    return (
      <span
        aria-disabled
        className="flex cursor-not-allowed items-center gap-2.5 rounded-md px-3 py-2 text-sm text-ink-muted/60"
      >
        <Icon className="size-4" />
        {label}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
        active
          ? "bg-accent font-medium text-accent-strong"
          : "text-ink-2 hover:bg-well hover:text-ink",
      )}
    >
      <Icon className={cn("size-4", active ? "text-accent-strong" : "text-ink-muted")} />
      {label}
    </Link>
  );
}
```

- [ ] **Step 14: Verify**

Run: `npm run lint` → clean. Run: `npm run build` → succeeds. Run: `npm run dev`, open `/sign-in` — page still renders correctly (no visual change yet; components are unused but exported, which does not fail lint/build).

- [ ] **Step 15: Commit**

```bash
git add src/components
git commit -m "feat: add shared Tempo UI components"
```

---

### Task 4: AppShell — sidebar + top bar

**Files:**
- Create: `src/components/app-shell.tsx`, `src/components/user-menu.tsx`
- Modify: `src/app/(dashboard)/layout.tsx`
- Delete: `src/components/dashboard/sidebar.tsx`, `src/components/dashboard/header.tsx`, `src/components/dashboard/sign-out-button.tsx`

**Interfaces:**
- Consumes: `Brand`, `NavLink`, `Avatar`, `ThemeToggle` (Task 3), shadcn `DropdownMenu`.
- Produces: `export function AppShell({ children }: { children: React.ReactNode })` — full-height flex: 240px sidebar + main column (64px top bar + scrollable content area with 24px padding). Sidebar user row shows "Ada Monroe" / "Product designer" with a dropdown menu containing "Sign out" that calls `authClient.signOut()` then `router.push("/sign-in")`.

- [ ] **Step 1: Create `src/components/user-menu.tsx`**

```tsx
"use client";

import { ChevronDown, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function UserMenu() {
  const router = useRouter();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left outline-none hover:bg-well">
        <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-medium text-accent-strong">
          AM
        </span>
        <span className="grid min-w-0 flex-1">
          <span className="truncate text-[13.5px] text-ink">Ada Monroe</span>
          <span className="truncate font-mono text-[11.5px] text-ink-muted">Product designer</span>
        </span>
        <ChevronDown className="size-[15px] shrink-0 text-ink-muted" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" className="w-56">
        <DropdownMenuItem
          onClick={() => authClient.signOut().then(() => router.push("/sign-in"))}
          className="gap-2 text-danger"
        >
          <LogOut className="size-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

- [ ] **Step 2: Create `src/components/app-shell.tsx`**

```tsx
"use client";

import {
  Bell,
  Briefcase,
  CalendarCheck,
  ChartColumn,
  FileText,
  Folder,
  IdCard,
  Search,
  Settings,
  Users,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { NavLink } from "@/components/nav-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";

const MENU = [
  { href: "/dashboard", icon: CalendarCheck, label: "Time sheets" },
  { href: "/projects", icon: Folder, label: "Projects" },
  { href: "#", icon: ChartColumn, label: "Reports", disabled: true },
  { href: "#", icon: Users, label: "Team", disabled: true },
];
const WORKSPACE = [
  { href: "#", icon: Briefcase, label: "Clients", disabled: true },
  { href: "#", icon: FileText, label: "Invoices", disabled: true },
];
const ADMIN = [{ href: "/employees", icon: IdCard, label: "Employees" }];

function Section({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1">
      <span className="px-3 pt-3 pb-1 font-mono text-[10.5px] uppercase tracking-wide text-ink-muted">
        {caption}
      </span>
      {children}
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh bg-bg">
      <aside className="flex w-60 shrink-0 flex-col border-r border-line bg-surface">
        <div className="px-4 py-4">
          <Brand />
        </div>
        <nav className="grid flex-1 content-start gap-4 overflow-y-auto px-3 pb-4">
          <Section caption="Menu">
            {MENU.map((item) => (
              <NavLink key={item.label} {...item} />
            ))}
          </Section>
          <Section caption="Workspace">
            {WORKSPACE.map((item) => (
              <NavLink key={item.label} {...item} />
            ))}
          </Section>
          <Section caption="Admin">
            {ADMIN.map((item) => (
              <NavLink key={item.label} {...item} />
            ))}
          </Section>
          <div className="mt-auto">
            <NavLink href="#" icon={Settings} label="Settings" disabled />
          </div>
        </nav>
        <div className="grid gap-2 border-t border-line px-3 py-3">
          <UserMenu />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-line bg-surface px-6">
          <div className="flex h-10 w-80 items-center gap-2.5 rounded-md bg-well px-3">
            <Search className="size-4 shrink-0 text-ink-muted" />
            <input
              placeholder="Search entries…"
              className="w-full bg-transparent text-[13.5px] text-ink outline-none placeholder:text-ink-muted"
            />
          </div>
          <div className="flex-1" />
          <button
            type="button"
            aria-label="Notifications"
            className="relative flex size-10 items-center justify-center rounded-md text-ink-2 transition-colors hover:bg-well hover:text-ink"
          >
            <Bell className="size-[18px]" />
            <span className="absolute right-2 top-2 size-2 rounded-full bg-accent-strong" />
          </button>
          <ThemeToggle />
        </header>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Rewrite `src/app/(dashboard)/layout.tsx`** (keep the auth check)

```tsx
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/sign-in");
  }
  return <AppShell>{children}</AppShell>;
}
```

- [ ] **Step 4: Delete old shell components**

Delete `src/components/dashboard/sidebar.tsx`, `src/components/dashboard/header.tsx`, `src/components/dashboard/sign-out-button.tsx`.

- [ ] **Step 5: Verify**

Run: `npm run lint` → clean (no dangling imports — the deleted files are gone entirely). Run: `npm run build` → succeeds. Run: `npm run dev`, sign in at `/sign-in` (create an account first if none exists) → `/dashboard` shows the Tempo sidebar (brand, sections MENU/WORKSPACE/ADMIN, disabled items), top bar (search, bell with orange dot, theme toggle). Toggle dark mode: colors flip. Sign out via user menu → back to `/sign-in`.

- [ ] **Step 6: Commit**

```bash
git add src/components/app-shell.tsx src/components/user-menu.tsx "src/app/(dashboard)/layout.tsx"
git rm src/components/dashboard/sidebar.tsx src/components/dashboard/header.tsx src/components/dashboard/sign-out-button.tsx
git commit -m "feat: add Tempo app shell with sidebar and top bar"
```

---

### Task 5: Time sheets — page, table, entry + delete dialogs

**Files:**
- Create: `src/components/dashboard/time-sheets/time-sheets-view.tsx`, `entries-table.tsx`, `new-entry-dialog.tsx`, `delete-entry-dialog.tsx`
- Rewrite: `src/app/(dashboard)/dashboard/page.tsx`

**Interfaces:**
- Consumes: `entries`, `weekSummary` (Task 2); `PageHeader`, `WeekChart`, `DataTable`, `StatusPill`, `statusTone`, `Field`, `WellInput`, `WellTextarea`, `Modal`, `ModalHeader`, `ModalFooter` (Task 3).
- Produces: `TimeSheetsView` (default-ish named export, no props) consumed by the page.

**Token fix first:** the design uses `on-danger` for text on solid danger buttons. Add to Task 1's globals.css (this is a correction, do it in this task):
- In `@theme inline`: `--color-on-danger: var(--on-danger);`
- In `:root`: `--on-danger: #fff7f3;`
- In `.dark`: `--on-danger: #2b120b;`

- [ ] **Step 1: Create `src/components/dashboard/time-sheets/entries-table.tsx`**

```tsx
"use client";

import { Pencil, Trash2 } from "lucide-react";
import type { Entry } from "@/types";
import { weekSummary } from "@/data/entries";
import { DataTable } from "@/components/data-table";
import { StatusPill, statusTone } from "@/components/status-pill";
import { Button } from "@/components/ui/button";

const DATE = "w-[140px] shrink-0";
const PROJECT = "w-[210px] shrink-0";
const HOURS = "w-[130px] shrink-0";
const STATUS = "w-[120px] shrink-0";
const ACTIONS = "w-[88px] shrink-0";

export function EntriesTable({
  entries,
  onDelete,
}: {
  entries: Entry[];
  onDelete: (id: string) => void;
}) {
  return (
    <DataTable
      headers={[
        <span key="d" className={DATE}>DATE</span>,
        <span key="p" className={PROJECT}>PROJECT</span>,
        <span key="x" className="min-w-0 flex-1">DESCRIPTION</span>,
        <span key="h" className={HOURS}>HOURS</span>,
        <span key="s" className={STATUS}>STATUS</span>,
        <span key="a" className={ACTIONS} />,
      ]}
      footerLeft={weekSummary.count}
      footerRight={weekSummary.totalLabel}
    >
      {entries.map((e) => (
        <div key={e.id} className="flex items-center gap-4 px-5 py-3.5">
          <span className={`${DATE} text-sm text-ink`}>{e.date}</span>
          <span className={`${PROJECT} truncate text-sm text-ink`}>{e.project}</span>
          <span className="min-w-0 flex-1 truncate text-sm text-ink-2">{e.description}</span>
          <div className={`${HOURS} grid gap-0.5`}>
            <span className="text-sm text-ink">{e.hours}</span>
            <span className="font-mono text-[10.5px] text-ink-muted">{e.span}</span>
          </div>
          <div className={STATUS}>
            <StatusPill status={e.status} tone={statusTone(e.status)} />
          </div>
          <div className={`${ACTIONS} flex items-center justify-end gap-1`}>
            <Button variant="ghost" size="icon" className="size-[30px] text-ink-muted hover:bg-well hover:text-ink" aria-label="Edit entry">
              <Pencil className="size-[15px]" />
            </Button>
            <Button variant="ghost" size="icon" className="size-[30px] text-ink-muted hover:bg-well hover:text-danger" aria-label="Delete entry" onClick={() => onDelete(e.id)}>
              <Trash2 className="size-[15px]" />
            </Button>
          </div>
        </div>
      ))}
    </DataTable>
  );
}
```

- [ ] **Step 2: Create `src/components/dashboard/time-sheets/new-entry-dialog.tsx`** (design 03)

```tsx
"use client";

import { Calendar, ChevronDown, Clock } from "lucide-react";
import { Field, WellInput, WellTextarea } from "@/components/field";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";

export function NewEntryDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="w-[640px] max-w-full">
        <ModalHeader title="New time sheet entry" onClose={() => onOpenChange(false)} />
        <div className="grid gap-5 px-6 pb-6">
          <p className="text-[13.5px] text-ink-2">
            Log time for a project — duration is calculated from start and end.
          </p>
          <Field label="Date">
            <div className="flex h-10 items-center gap-2.5 rounded-md bg-well px-3">
              <Calendar className="size-[15px] shrink-0 text-ink-2" />
              <span className="text-sm text-ink">Tuesday, October 15</span>
            </div>
          </Field>
          <Field label="Project">
            <div className="flex h-10 items-center justify-between rounded-md bg-well px-3">
              <span className="truncate text-sm text-ink">Acme Studio — Website refresh</span>
              <ChevronDown className="size-[15px] shrink-0 text-ink-2" />
            </div>
          </Field>
          <Field label="Description">
            <WellTextarea defaultValue="Wireframes and homepage copy for the refresh — see the latest notes." />
          </Field>
          <div className="flex gap-4">
            <Field label="Start" className="flex-1">
              <div className="flex h-10 items-center justify-between rounded-md bg-well px-3">
                <span className="font-mono text-sm text-ink">09:00</span>
                <ChevronDown className="size-[15px] text-ink-muted" />
              </div>
            </Field>
            <Field label="End" className="flex-1">
              <div className="flex h-10 items-center justify-between rounded-md bg-well px-3">
                <span className="font-mono text-sm text-ink">17:30</span>
                <ChevronDown className="size-[15px] text-ink-muted" />
              </div>
            </Field>
          </div>
          <div className="flex items-center gap-2.5 rounded-md bg-accent-soft px-3.5 py-3">
            <Clock className="size-4 shrink-0 text-accent-strong" />
            <span className="font-heading text-lg font-semibold text-accent-strong">8.5 hours</span>
            <span className="flex-1" />
            <span className="font-mono text-[11px] text-ink-2">09:00 – 17:30 · auto-calculated</span>
          </div>
          <Field label="Notes (optional)">
            <WellInput placeholder="Anything worth remembering…" />
          </Field>
        </div>
        <ModalFooter>
          <Button variant="ghost" className="h-9 px-3 text-ink-muted hover:text-ink" onClick={() => onOpenChange(false)}>
            Discard
          </Button>
          <span className="flex-1" />
          <Button variant="secondary" className="h-9 px-4" onClick={() => onOpenChange(false)}>
            Save as Draft
          </Button>
          <Button className="h-9 px-4" onClick={() => onOpenChange(false)}>
            Save Entry
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  );
}
```

- [ ] **Step 3: Create `src/components/dashboard/time-sheets/delete-entry-dialog.tsx`** (design 04)

```tsx
"use client";

import { AlertTriangle } from "lucide-react";
import type { Entry } from "@/types";
import { Modal, ModalFooter } from "@/components/modal";
import { Button } from "@/components/ui/button";

export function DeleteEntryDialog({
  entry,
  onOpenChange,
}: {
  entry: Entry | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Modal open={entry !== null} onOpenChange={onOpenChange}>
      {entry && (
        <div className="w-[440px] max-w-full">
          <div className="grid justify-items-center gap-4 px-8 pt-8 pb-6 text-center">
            <span className="flex size-10 items-center justify-center rounded-full bg-danger-soft">
              <AlertTriangle className="size-[18px] text-danger" />
            </span>
            <div className="grid gap-1.5">
              <h2 className="font-heading text-[22px] font-semibold text-ink">Delete this entry?</h2>
              <p className="text-sm text-ink-2">
                This will permanently remove the entry from your time sheets. This action cannot be undone.
              </p>
            </div>
            <div className="grid w-full gap-0.5 rounded-md bg-well px-4 py-3 text-left">
              <span className="text-sm text-ink">{entry.project}</span>
              <span className="font-mono text-[11.5px] text-ink-muted">
                {entry.date} · {entry.span} · {entry.hours}
              </span>
            </div>
          </div>
          <ModalFooter>
            <Button variant="secondary" className="h-9 px-4" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <span className="flex-1" />
            <Button className="h-9 bg-danger px-4 text-on-danger hover:bg-danger/85" onClick={() => onOpenChange(false)}>
              Delete Entry
            </Button>
          </ModalFooter>
        </div>
      )}
    </Modal>
  );
}
```

- [ ] **Step 4: Create `src/components/dashboard/time-sheets/time-sheets-view.tsx`**

```tsx
"use client";

import { useState } from "react";
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, Download, Funnel, Plus } from "lucide-react";
import { entries, weekSummary } from "@/data/entries";
import type { Entry } from "@/types";
import { PageHeader } from "@/components/page-header";
import { WeekChart } from "@/components/week-chart";
import { Button } from "@/components/ui/button";
import { EntriesTable } from "./entries-table";
import { NewEntryDialog } from "./new-entry-dialog";
import { DeleteEntryDialog } from "./delete-entry-dialog";

const PERIODS = ["October 7 – 13, 2024", "October 14 – 20, 2024", "October 21 – 27, 2024"];

export function TimeSheetsView() {
  const [periodIndex, setPeriodIndex] = useState(1);
  const [entryOpen, setEntryOpen] = useState(false);
  const [deleting, setDeleting] = useState<Entry | null>(null);

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Time sheets"
        subtitle="Track time across projects — filtered to October 14 – 20."
        actions={
          <>
            <Button variant="secondary" className="h-9 gap-2 px-3.5">
              <Download className="size-4" />
              Export
            </Button>
            <Button className="h-9 gap-2 px-3.5" onClick={() => setEntryOpen(true)}>
              <Plus className="size-4" />
              New entry
            </Button>
          </>
        }
      />
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous week"
            className="size-[34px] rounded-md bg-well text-ink-2 hover:text-ink"
            onClick={() => setPeriodIndex((i) => Math.max(0, i - 1))}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <span className="px-2 text-sm text-ink">{PERIODS[periodIndex]}</span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next week"
            className="size-[34px] rounded-md bg-well text-ink-2 hover:text-ink"
            onClick={() => setPeriodIndex((i) => Math.min(PERIODS.length - 1, i + 1))}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
        <span className="flex-1" />
        <Button variant="secondary" className="h-9 gap-1.5 bg-accent-soft px-3 text-[13px] text-accent-strong hover:bg-accent-soft/80">
          <Funnel className="size-[14px]" />
          Custom range
          <ChevronDown className="size-[14px]" />
        </Button>
        <div className="flex h-9 items-center gap-2 rounded-md bg-well px-3 text-[12.5px] text-ink">
          <Calendar className="size-[14px] text-ink-muted" />
          14 Oct 2024
        </div>
        <span className="font-mono text-[11px] text-ink-muted">to</span>
        <div className="flex h-9 items-center gap-2 rounded-md bg-well px-3 text-[12.5px] text-ink">
          <Calendar className="size-[14px] text-ink-muted" />
          20 Oct 2024
        </div>
        <Button className="h-9 gap-2 px-3.5">Apply</Button>
      </div>
      <div className="flex items-center justify-between gap-6 rounded-lg bg-surface p-5">
        <div className="grid w-[200px] shrink-0 gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">{weekSummary.caption}</span>
          <span className="font-heading text-[38px] font-semibold leading-none text-ink">{weekSummary.total}</span>
          <span className="text-[13.5px] text-ink-2">{weekSummary.sub}</span>
        </div>
        <WeekChart hours={weekSummary.hours} />
      </div>
      <EntriesTable entries={entries} onDelete={setDeleting} />
      <NewEntryDialog open={entryOpen} onOpenChange={setEntryOpen} />
      <DeleteEntryDialog entry={deleting} onOpenChange={(open) => !open && setDeleting(null)} />
    </div>
  );
}
```

- [ ] **Step 5: Rewrite `src/app/(dashboard)/dashboard/page.tsx`**

```tsx
import { TimeSheetsView } from "@/components/dashboard/time-sheets/time-sheets-view";

export default function DashboardPage() {
  return <TimeSheetsView />;
}
```

- [ ] **Step 6: Verify**

Run: `npm run lint` → clean. Run: `npm run build` → succeeds. Run: `npm run dev` → `/dashboard`: header, filter row, summary card with chart (Thursday bar accent, Sat/Sun 4px stubs), table with 6 rows and status pills, footer "6 entries / 35.5 h total". Click "New entry" → modal 03; close; click trash icon on the Northwind draft row → modal 04 with recap "Tue, Oct 15 · 10:00 – 11:00 · 1.0 h". Check dark mode flip.

- [ ] **Step 7: Commit**

```bash
git add src/app/globals.css src/components/dashboard/time-sheets "src/app/(dashboard)/dashboard/page.tsx"
git commit -m "feat: implement time sheets page with entry and delete dialogs"
```

---

### Task 6: Employees — page, table, 3 dialogs

**Files:**
- Create: `src/components/dashboard/employees/employees-view.tsx`, `employees-table.tsx`, `new-employee-dialog.tsx`, `edit-employee-dialog.tsx`, `invite-sent-dialog.tsx`
- Create: `src/app/(dashboard)/employees/page.tsx`

**Interfaces:**
- Consumes: `employees` (Task 2), shared components (Task 3), `Modal*` (Task 3).
- Produces: `EmployeesView` (no props); dialogs with props: `NewEmployeeDialog({ open, onOpenChange, onInvite })` where `onInvite(name: string, email: string)` swaps to the invite-sent dialog; `EditEmployeeDialog({ open, onOpenChange })`; `InviteSentDialog({ open, onOpenChange, name, email })`.

- [ ] **Step 1: Create `src/components/dashboard/employees/employees-table.tsx`**

```tsx
"use client";

import { Pencil, Trash2 } from "lucide-react";
import type { Employee } from "@/types";
import { Avatar } from "@/components/avatar";
import { DataTable } from "@/components/data-table";
import { StatusPill, statusTone } from "@/components/status-pill";
import { Button } from "@/components/ui/button";

const EMAIL = "w-[230px] shrink-0";
const ROLE = "w-[110px] shrink-0";
const STATUS = "w-[120px] shrink-0";
const LAST = "w-[130px] shrink-0";
const ACTIONS = "w-[88px] shrink-0";

export function EmployeesTable({ employees, onEdit }: { employees: Employee[]; onEdit: () => void }) {
  return (
    <DataTable
      headers={[
        <span key="e" className="min-w-0 flex-1">EMPLOYEE</span>,
        <span key="m" className={EMAIL}>EMAIL</span>,
        <span key="r" className={ROLE}>ROLE</span>,
        <span key="s" className={STATUS}>STATUS</span>,
        <span key="l" className={LAST}>LAST ACTIVE</span>,
        <span key="a" className={ACTIONS} />,
      ]}
      footerLeft={`${employees.length} employees`}
      footerRight="Sorted by name · A–Z"
    >
      {employees.map((e) => (
        <div key={e.id} className="flex items-center gap-4 px-5 py-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Avatar initials={e.initials} tone={e.tone} size={30} />
            <span className="truncate text-sm text-ink">{e.name}</span>
          </div>
          <span className={`${EMAIL} truncate text-sm text-ink-2`}>{e.email}</span>
          <span className={`${ROLE} text-sm ${e.role === "Admin" ? "text-accent-strong" : "text-ink-2"}`}>{e.role}</span>
          <div className={STATUS}>
            <StatusPill status={e.status} tone={statusTone(e.status)} />
          </div>
          <span className={`${LAST} text-[12.5px] text-ink-2`}>{e.lastActive}</span>
          <div className={`${ACTIONS} flex items-center justify-end gap-1`}>
            <Button variant="ghost" size="icon" className="size-[30px] text-ink-muted hover:bg-well hover:text-ink" aria-label="Edit employee" onClick={onEdit}>
              <Pencil className="size-[15px]" />
            </Button>
            <Button variant="ghost" size="icon" className="size-[30px] text-ink-muted hover:bg-well hover:text-danger" aria-label="Delete employee">
              <Trash2 className="size-[15px]" />
            </Button>
          </div>
        </div>
      ))}
    </DataTable>
  );
}
```

- [ ] **Step 2: Create `src/components/dashboard/employees/new-employee-dialog.tsx`** (design 06)

```tsx
"use client";

import { ChevronDown, KeyRound, Mail, Send } from "lucide-react";
import { useState } from "react";
import { Field, WellInput } from "@/components/field";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";

export function NewEmployeeDialog({
  open,
  onOpenChange,
  onInvite,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInvite: (name: string, email: string) => void;
}) {
  const [name, setName] = useState("Ada Monroe");
  const [email, setEmail] = useState("ada@studio.co");

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="w-[560px] max-w-full">
        <ModalHeader title="New employee" onClose={() => onOpenChange(false)} />
        <div className="grid gap-5 px-6 pb-6">
          <p className="text-[13.5px] text-ink-2">
            Add a team member — they&apos;ll receive an invite email with a setup code.
          </p>
          <Field label="Full name">
            <WellInput value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Email">
            <WellInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <div className="grid gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">Role · controls login access</span>
            <div className="flex h-10 items-center justify-between rounded-md bg-well px-3">
              <span className="text-sm text-ink">Member</span>
              <ChevronDown className="size-[15px] text-ink-2" />
            </div>
          </div>
          <div className="flex items-start gap-2">
            <KeyRound className="mt-0.5 size-[13px] shrink-0 text-ink-muted" />
            <span className="text-[12.5px] text-ink-2">
              Log and view own time · access starts after the invite is accepted.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <Mail className="mt-0.5 size-[14px] shrink-0 text-ink-muted" />
            <span className="text-[12.5px] text-ink-2">
              An email with a unique setup code will be sent to this address.
            </span>
          </div>
        </div>
        <ModalFooter>
          <Button variant="secondary" className="h-9 px-4" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <span className="flex-1" />
          <Button
            className="h-9 gap-2 px-4"
            onClick={() => {
              onOpenChange(false);
              onInvite(name, email);
            }}
          >
            <Send className="size-4" />
            Invite employee
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  );
}
```

- [ ] **Step 3: Create `src/components/dashboard/employees/edit-employee-dialog.tsx`** (design 07)

```tsx
"use client";

import { Check, ChevronDown, Eye } from "lucide-react";
import { Field, WellInput } from "@/components/field";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";

const ROLES = [
  { name: "Admin", desc: "Full access · manage team & approvals" },
  { name: "Manager", desc: "Approve entries · manage projects" },
  { name: "Member", desc: "Log and view own time" },
];

export function EditEmployeeDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="w-[560px] max-w-full">
        <ModalHeader title="Edit employee" onClose={() => onOpenChange(false)} />
        <div className="grid gap-5 px-6 pb-6">
          <p className="text-[13.5px] text-ink-2">Update details and access for this team member.</p>
          <div className="flex gap-4">
            <Field label="Full name" className="flex-1">
              <WellInput defaultValue="Priya Nair" />
            </Field>
            <Field label="Email" className="flex-1">
              <WellInput defaultValue="priya@studio.co" />
            </Field>
          </div>
          <Field label="Password" hint="Leave blank to keep current">
            <div className="flex h-10 items-center rounded-md bg-well px-3">
              <input type="password" defaultValue="••••••••••" className="w-full bg-transparent text-sm text-ink outline-none" />
              <Eye className="size-4 shrink-0 text-ink-muted" />
            </div>
          </Field>
          <div className="grid gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">Role · controls login access</span>
            <div className="flex h-10 items-center justify-between rounded-md bg-well px-3">
              <span className="text-sm text-ink">Member</span>
              <ChevronDown className="size-[15px] text-ink-2" />
            </div>
            <div className="grid gap-1 rounded-lg bg-surface p-2 shadow-lg ring-1 ring-line">
              {ROLES.map((r) => (
                <div key={r.name} className={`flex items-center justify-between gap-4 rounded-md px-3 py-2 ${r.name === "Member" ? "bg-accent-soft" : ""}`}>
                  <div className="grid gap-0.5">
                    <span className={`text-sm ${r.name === "Member" ? "text-accent-strong" : "text-ink"}`}>{r.name}</span>
                    <span className={`font-mono text-[11.5px] ${r.name === "Member" ? "text-accent-strong" : "text-ink-muted"}`}>{r.desc}</span>
                  </div>
                  {r.name === "Member" && <Check className="size-[15px] text-accent-strong" />}
                </div>
              ))}
            </div>
          </div>
          <Field label="Status">
            <div className="flex h-10 items-center justify-between rounded-md bg-well px-3">
              <span className="text-sm text-ink">Active</span>
              <ChevronDown className="size-[15px] text-ink-muted" />
            </div>
          </Field>
        </div>
        <ModalFooter>
          <Button variant="secondary" className="h-9 px-4" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <span className="flex-1" />
          <Button className="h-9 gap-2 px-4" onClick={() => onOpenChange(false)}>
            <Check className="size-4" />
            Save changes
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  );
}
```

- [ ] **Step 4: Create `src/components/dashboard/employees/invite-sent-dialog.tsx`** (design 08)

```tsx
"use client";

import { Check } from "lucide-react";
import { Modal, ModalFooter } from "@/components/modal";
import { Button } from "@/components/ui/button";

export function InviteSentDialog({
  open,
  onOpenChange,
  name,
  email,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
  email: string;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="w-[560px] max-w-full">
        <div className="grid justify-items-center gap-4 px-8 pt-8 pb-6 text-center">
          <span className="flex size-10 items-center justify-center rounded-full bg-sage-soft">
            <Check className="size-[18px] text-sage" />
          </span>
          <div className="grid gap-1.5">
            <h2 className="font-heading text-2xl font-semibold text-ink">Invite sent</h2>
            <p className="text-sm text-ink-2">
              An email with a unique setup code is on its way to {email}. Once they enter the code,
              they&apos;ll create their password and sign in.
            </p>
          </div>
          <div className="grid w-full gap-0.5 rounded-md bg-well px-4 py-3 text-left">
            <span className="text-sm text-ink">
              {name} · {email}
            </span>
            <span className="font-mono text-[11.5px] text-ink-muted">Member · Invited · code valid for 24 hours</span>
          </div>
        </div>
        <ModalFooter>
          <Button variant="secondary" className="h-9 px-4" onClick={() => onOpenChange(false)}>
            Resend email
          </Button>
          <span className="flex-1" />
          <Button className="h-9 px-4" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  );
}
```

- [ ] **Step 5: Create `src/components/dashboard/employees/employees-view.tsx`**

```tsx
"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, ChevronDown, Download, Plus, Search } from "lucide-react";
import { employees } from "@/data/employees";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { EmployeesTable } from "./employees-table";
import { NewEmployeeDialog } from "./new-employee-dialog";
import { EditEmployeeDialog } from "./edit-employee-dialog";
import { InviteSentDialog } from "./invite-sent-dialog";

export function EmployeesView() {
  const [query, setQuery] = useState("");
  const [newOpen, setNewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [invite, setInvite] = useState<{ open: boolean; name: string; email: string }>({
    open: false,
    name: "",
    email: "",
  });

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(
      (e) => e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q) || e.role.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Employees"
        subtitle="Manage your team — roles control what each member can access."
        actions={
          <>
            <Button variant="secondary" className="h-9 gap-2 px-3.5">
              <Download className="size-4" />
              Export
            </Button>
            <Button className="h-9 gap-2 px-3.5" onClick={() => setNewOpen(true)}>
              <Plus className="size-4" />
              New Employee
            </Button>
          </>
        }
      />
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex h-9 w-[270px] items-center gap-2 rounded-md bg-well px-3">
          <Search className="size-[15px] shrink-0 text-ink-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search employees…"
            className="w-full bg-transparent text-[13.5px] text-ink outline-none placeholder:text-ink-muted"
          />
        </div>
        <FilterSelect label="All roles" />
        <FilterSelect label="All statuses" />
        <span className="flex-1" />
        <Button variant="secondary" className="h-9 gap-1.5 px-3 text-[13px]">
          <ArrowUpDown className="size-[13px] text-ink-2" />
          Name A–Z
          <ChevronDown className="size-[13px] text-ink-muted" />
        </Button>
      </div>
      <EmployeesTable employees={visible} onEdit={() => setEditOpen(true)} />
      <NewEmployeeDialog
        open={newOpen}
        onOpenChange={setNewOpen}
        onInvite={(name, email) => setInvite({ open: true, name, email })}
      />
      <EditEmployeeDialog open={editOpen} onOpenChange={setEditOpen} />
      <InviteSentDialog
        open={invite.open}
        onOpenChange={(open) => setInvite((s) => ({ ...s, open }))}
        name={invite.name}
        email={invite.email}
      />
    </div>
  );
}

function FilterSelect({ label }: { label: string }) {
  return (
    <div className="flex h-9 items-center gap-1.5 rounded-md bg-well px-3">
      <span className="text-[13px] text-ink-2">{label}</span>
      <ChevronDown className="size-[13px] text-ink-muted" />
    </div>
  );
}
```

Note: EditEmployeeDialog is opened from table row pencil icons. Wire it: add `onEdit` prop to `EmployeesTable` (`onEdit: () => void`) and call it in the pencil button's `onClick` — adjust Step 1's table accordingly.

- [ ] **Step 6: Create `src/app/(dashboard)/employees/page.tsx`**

```tsx
import { EmployeesView } from "@/components/dashboard/employees/employees-view";

export default function EmployeesPage() {
  return <EmployeesView />;
}
```

- [ ] **Step 7: Verify**

Run: `npm run lint` → clean. Run: `npm run build` → succeeds. Run: `npm run dev` → `/employees`: table with 6 rows (Ada role in accent, status pills Active/Invited/Suspended), footer "6 employees / Sorted by name · A–Z". Search "priya" filters to 1 row. "New Employee" → modal 06 → "Invite employee" → modal 08 with recap. Pencil button → modal 07 with role dropdown.

- [ ] **Step 8: Commit**

```bash
git add src/components/dashboard/employees "src/app/(dashboard)/employees"
git commit -m "feat: implement employees page with new/edit/invite dialogs"
```

---

### Task 7: Projects — page, table, new project dialog

**Files:**
- Create: `src/components/dashboard/projects/projects-view.tsx`, `projects-table.tsx`, `new-project-dialog.tsx`
- Create: `src/app/(dashboard)/projects/page.tsx`

**Interfaces:**
- Consumes: `projects` (Task 2), shared components (Task 3).
- Produces: `ProjectsView` (no props); `NewProjectDialog({ open, onOpenChange })`.

- [ ] **Step 1: Create `src/components/dashboard/projects/projects-table.tsx`**

```tsx
"use client";

import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import type { Project } from "@/types";
import { Avatar } from "@/components/avatar";
import { DataTable } from "@/components/data-table";
import { Progress } from "@/components/progress";
import { StatusPill, statusTone } from "@/components/status-pill";
import { Button } from "@/components/ui/button";

const TIMELINE = "w-[210px] shrink-0";
const TEAM = "w-[150px] shrink-0";
const STATUS = "w-[120px] shrink-0";
const ACTIONS = "w-[88px] shrink-0";

function progressTone(project: Project) {
  if (project.status === "At risk") return "danger";
  if (project.status === "Planned") return "danger";
  return project.progress >= 70 ? "sage" : "accent";
}

export function ProjectsTable({ projects }: { projects: Project[] }) {
  return (
    <DataTable
      headers={[
        <span key="p" className="min-w-0 flex-1">PROJECT</span>,
        <span key="t" className={TIMELINE}>TIMELINE</span>,
        <span key="m" className={TEAM}>TEAM</span>,
        <span key="s" className={STATUS}>STATUS</span>,
        <span key="a" className={ACTIONS} />,
      ]}
      footerLeft={`${projects.length} projects`}
      footerRight="3 on track · 1 at risk · 1 on hold"
    >
      {projects.map((p) => (
        <div key={p.id} className="flex items-center gap-4 px-5 py-3.5">
          <div className="grid min-w-0 flex-1 gap-0.5">
            <Link href={`/projects/${p.id}`} className="truncate text-sm text-ink hover:text-accent-strong">
              {p.fullTitle}
            </Link>
            <span className="truncate font-mono text-[12.5px] text-ink-muted">{p.client}</span>
          </div>
          <div className={`${TIMELINE} grid gap-1.5`}>
            <span className="font-mono text-xs text-ink-2">{p.dates}</span>
            <div className="flex items-center gap-2">
              <Progress pct={p.progress} tone={progressTone(p)} />
              <span className="font-mono text-[11px] text-ink-muted">{p.progress}%</span>
            </div>
          </div>
          <div className={`${TEAM} flex items-center gap-1`}>
            {p.team.map((m) => (
              <Avatar key={m.initials + m.tone} initials={m.initials} tone={m.tone} size={26} />
            ))}
            <span className="pl-1 font-mono text-[11.5px] text-ink-muted">{p.teamMore}</span>
          </div>
          <div className={STATUS}>
            <StatusPill status={p.status} tone={statusTone(p.status)} />
          </div>
          <div className={`${ACTIONS} flex items-center justify-end gap-1`}>
            <Button variant="ghost" size="icon" className="size-[30px] text-ink-muted hover:bg-well hover:text-ink" aria-label="Edit project">
              <Pencil className="size-[15px]" />
            </Button>
            <Button variant="ghost" size="icon" className="size-[30px] text-ink-muted hover:bg-well hover:text-danger" aria-label="Delete project">
              <Trash2 className="size-[15px]" />
            </Button>
          </div>
        </div>
      ))}
    </DataTable>
  );
}
```

Note: the Progress track in the design is 80×6 (spec) — `Progress` already uses `w-[80px] h-1.5`. The detail page uses a 120×8 variant via `className="h-2 w-[120px]"`.

- [ ] **Step 2: Create `src/components/dashboard/projects/new-project-dialog.tsx`** (design 12)

```tsx
"use client";

import { Calendar, Check, ChevronDown, FolderPlus, UserPlus } from "lucide-react";
import { Field, WellInput, WellTextarea } from "@/components/field";
import { Avatar } from "@/components/avatar";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";

const MEMBERS = [
  { name: "Ada Monroe", role: "Admin", initials: "AM", tone: "accent" as const },
  { name: "Jonas Weber", role: "Manager", initials: "JW", tone: "sage" as const },
  { name: "Priya Nair", role: "Member", initials: "PN", tone: "slate" as const },
];

export function NewProjectDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="w-[600px] max-w-full">
        <ModalHeader title="New project" onClose={() => onOpenChange(false)} />
        <div className="grid gap-5 px-6 pb-6">
          <p className="text-[13.5px] text-ink-2">Set up a project, its timeline, and the contributing team.</p>
          <Field label="Project name">
            <WellInput defaultValue="Acme Studio — Website refresh" />
          </Field>
          <div className="flex gap-4">
            <Field label="Client" className="flex-1">
              <WellInput defaultValue="Acme Studio" />
            </Field>
            <Field label="Project manager" className="flex-1">
              <div className="flex h-10 items-center justify-between rounded-md bg-well px-3">
                <span className="truncate text-sm text-ink">Jonas Weber · Manager</span>
                <ChevronDown className="size-[15px] shrink-0 text-ink-2" />
              </div>
            </Field>
          </div>
          <div className="flex gap-4">
            <Field label="Start date" className="flex-1">
              <div className="flex h-10 items-center gap-2.5 rounded-md bg-well px-3">
                <Calendar className="size-[15px] shrink-0 text-ink-2" />
                <span className="text-sm text-ink">14 Oct 2024</span>
              </div>
            </Field>
            <Field label="End date · ≈10 weeks" className="flex-1">
              <div className="flex h-10 items-center gap-2.5 rounded-md bg-well px-3">
                <Calendar className="size-[15px] shrink-0 text-ink-2" />
                <span className="text-sm text-ink">20 Dec 2024</span>
              </div>
            </Field>
          </div>
          <Field label="Description">
            <WellTextarea
              className="min-h-[56px]"
              defaultValue="Refresh the Acme Studio website — new pages, brand updates, and a component library."
            />
          </Field>
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">Team · contributors</span>
              <Button variant="secondary" className="h-7 gap-1.5 px-2.5 text-[13px] text-accent-strong">
                <UserPlus className="size-4" />
                Add member
              </Button>
            </div>
            {MEMBERS.map((m) => (
              <div key={m.name} className="flex items-center gap-3 rounded-md bg-well px-3 py-2">
                <span className="flex size-[18px] items-center justify-center rounded-[4px] bg-accent-strong">
                  <Check className="size-3 text-on-accent" />
                </span>
                <Avatar initials={m.initials} tone={m.tone} size={24} />
                <span className="flex-1 text-sm text-ink">{m.name}</span>
                <span className="font-mono text-[11px] text-ink-muted">{m.role}</span>
              </div>
            ))}
          </div>
        </div>
        <ModalFooter>
          <Button variant="secondary" className="h-9 px-4" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <span className="flex-1" />
          <Button className="h-9 gap-2 px-4" onClick={() => onOpenChange(false)}>
            <FolderPlus className="size-4" />
            Create project
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  );
}
```

- [ ] **Step 3: Create `src/components/dashboard/projects/projects-view.tsx`**

```tsx
"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, ChevronDown, Download, Plus, Search } from "lucide-react";
import { projects } from "@/data/projects";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { ProjectsTable } from "./projects-table";
import { NewProjectDialog } from "./new-project-dialog";

export function ProjectsView() {
  const [query, setQuery] = useState("");
  const [newOpen, setNewOpen] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) => p.name.toLowerCase().includes(q) || p.client.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Projects"
        subtitle="Track projects, their teams, and their timelines."
        actions={
          <>
            <Button variant="secondary" className="h-9 gap-2 px-3.5">
              <Download className="size-4" />
              Export
            </Button>
            <Button className="h-9 gap-2 px-3.5" onClick={() => setNewOpen(true)}>
              <Plus className="size-4" />
              New Project
            </Button>
          </>
        }
      />
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex h-9 w-[270px] items-center gap-2 rounded-md bg-well px-3">
          <Search className="size-[15px] shrink-0 text-ink-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects…"
            className="w-full bg-transparent text-[13.5px] text-ink outline-none placeholder:text-ink-muted"
          />
        </div>
        <div className="flex h-9 items-center gap-1.5 rounded-md bg-well px-3">
          <span className="text-[13px] text-ink-2">All statuses</span>
          <ChevronDown className="size-[13px] text-ink-muted" />
        </div>
        <div className="flex h-9 items-center gap-1.5 rounded-md bg-well px-3">
          <span className="text-[13px] text-ink-2">All managers</span>
          <ChevronDown className="size-[13px] text-ink-muted" />
        </div>
        <span className="flex-1" />
        <Button variant="secondary" className="h-9 gap-1.5 px-3 text-[13px]">
          <ArrowUpDown className="size-[13px] text-ink-2" />
          Name A–Z
          <ChevronDown className="size-[13px] text-ink-muted" />
        </Button>
      </div>
      <ProjectsTable projects={visible} />
      <NewProjectDialog open={newOpen} onOpenChange={setNewOpen} />
    </div>
  );
}
```

- [ ] **Step 4: Create `src/app/(dashboard)/projects/page.tsx`**

```tsx
import { ProjectsView } from "@/components/dashboard/projects/projects-view";

export default function ProjectsPage() {
  return <ProjectsView />;
}
```

- [ ] **Step 5: Verify**

Run: `npm run lint` → clean. Run: `npm run build` → succeeds. Run: `npm run dev` → `/projects`: 5 rows with progress bars (Northwind 80% sage, Fern & Field 25% danger, Atlas 10% danger), avatars + "+N", status pills, footer "5 projects / 3 on track · 1 at risk · 1 on hold". "New Project" → modal 12. Search "north" filters. Click "Website refresh" link → 404 for now (route arrives in Task 8 — acceptable).

- [ ] **Step 6: Commit**

```bash
git add src/components/dashboard/projects "src/app/(dashboard)/projects/page.tsx"
git commit -m "feat: implement projects page with new project dialog"
```

---

### Task 8: Project detail — tabs, meta, timeline, team, approvals, board (static)

**Files:**
- Create: `src/components/dashboard/projects/project-tabs.tsx`, `contributors-card.tsx`, `approvals-card.tsx`, `project-detail-view.tsx`
- Create: `src/components/dashboard/tasks/task-board.tsx` (static server component — dialogs come in Task 9)
- Create: `src/app/(dashboard)/projects/[id]/page.tsx`, `src/app/(dashboard)/projects/[id]/not-found.tsx`

**Interfaces:**
- Consumes: `projectDetail` (Task 2), `tasks` (Task 2), `Timeline`, `Progress`, `StatusPill`, `Avatar`, `PageHeader` (Task 3).
- Produces: `ProjectDetailView({ project, tab }: { project: ProjectDetail; tab: string })` — server-compatible (tabs are `Link`s); `TaskBoard({ tasks }: { tasks: Task[] })` — static render; consumed by Task 9 which converts it to a client component with dialogs.

- [ ] **Step 1: Create `src/components/dashboard/projects/project-tabs.tsx`**

```tsx
import Link from "next/link";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "team", label: "Team" },
  { id: "tasks", label: "Tasks", count: "9" },
  { id: "approvals", label: "Approvals" },
];

export function ProjectTabs({ projectId, tab }: { projectId: string; tab: string }) {
  return (
    <div className="flex items-center gap-1 border-b border-line">
      {TABS.map((t) => {
        const active = tab === t.id;
        return (
          <Link
            key={t.id}
            href={`/projects/${projectId}?tab=${t.id}`}
            className={cn(
              "flex items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-[13.5px]",
              active
                ? "border-accent-strong bg-accent-soft/60 text-accent-strong"
                : "border-transparent text-ink-2 hover:text-ink",
            )}
          >
            {t.label}
            {t.count && (
              <span className="flex size-[18px] items-center justify-center rounded-full bg-accent-strong font-mono text-[10px] text-on-accent">
                {t.count}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 2: Create `src/components/dashboard/projects/contributors-card.tsx`** (design 13 lower-left)

```tsx
import { Plus } from "lucide-react";
import type { Contributor } from "@/types";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";

export function ContributorsCard({ contributors }: { contributors: Contributor[] }) {
  return (
    <div className="grid content-start gap-4 rounded-lg bg-surface p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <h3 className="text-[15px] font-medium text-ink">Contributors</h3>
          <span className="font-mono text-xs text-ink-muted">5</span>
        </div>
        <Button variant="secondary" className="h-7 gap-1.5 px-2.5 text-[13px] text-accent-strong">
          <Plus className="size-4" />
          Add Member
        </Button>
      </div>
      <div className="grid gap-1">
        {contributors.map((c) => (
          <div key={c.name} className="flex items-center gap-3 py-1.5">
            <Avatar initials={c.initials} tone={c.tone} size={26} />
            <div className="grid min-w-0 flex-1">
              <span className="truncate text-sm text-ink">{c.name}</span>
              <span className="truncate font-mono text-[11px] text-ink-muted">{c.role}</span>
            </div>
            <span className="font-mono text-xs text-ink-2">{c.hours}</span>
          </div>
        ))}
      </div>
      <button type="button" className="justify-self-start text-[13px] text-accent-strong hover:underline">
        +2 more members
      </button>
    </div>
  );
}
```

- [ ] **Step 3: Create `src/components/dashboard/projects/approvals-card.tsx`** (design 13 lower-right)

```tsx
import { ArrowRight, Check, CircleDot, FileCheck } from "lucide-react";
import type { ApprovalRequest } from "@/types";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/status-pill";
import { Button } from "@/components/ui/button";

export function ApprovalsCard({
  status,
  chain,
  current,
  requests,
}: {
  status: string;
  chain: string[];
  current: number;
  requests: ApprovalRequest[];
}) {
  return (
    <div className="grid content-start gap-4 rounded-lg bg-surface p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-medium text-ink">Approval process</h3>
        <span className="font-mono text-[11px] text-accent-strong">{status}</span>
      </div>
      <div className="flex items-center gap-2">
        {chain.map((step, i) => (
          <div key={step} className="flex items-center gap-2">
            <span
              className={cn(
                "flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs",
                i < current ? "bg-sage-soft text-sage" : i === current ? "bg-accent-soft text-accent-strong" : "bg-well text-ink-2",
              )}
            >
              {i < current ? <Check className="size-3" /> : <CircleDot className="size-3" />}
              {step}
            </span>
            {i < chain.length - 1 && <ArrowRight className="size-3 text-ink-muted" />}
          </div>
        ))}
      </div>
      <div className="h-px w-full bg-line" />
      <div className="grid gap-3">
        {requests.map((r) => (
          <div key={r.id} className="flex items-center gap-3">
            <FileCheck className={cn("size-4 shrink-0", r.state === "pending" ? "text-accent-strong" : "text-sage")} />
            <div className="grid min-w-0 flex-1">
              <span className="truncate text-[13.5px] text-ink">{r.title}</span>
              <span className="truncate font-mono text-[11px] text-ink-muted">{r.sub}</span>
            </div>
            <span className="font-mono text-[12.5px] text-ink-2">{r.hours}</span>
            {r.state === "pending" ? (
              <div className="flex items-center gap-1.5">
                <Button className="h-7 px-3 text-[13px]">Approve</Button>
                <Button variant="outline" className="h-7 border-line px-3 text-[13px] text-ink-2">Reject</Button>
              </div>
            ) : (
              <StatusPill status="Approved" tone="sage" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create `src/components/dashboard/tasks/task-board.tsx`** (design 14, static — no drag, no dialogs yet)

```tsx
import { ChevronDown, Users } from "lucide-react";
import type { ColumnId, Task } from "@/types";
import { Avatar } from "@/components/avatar";
import { cn } from "@/lib/utils";

export const COLUMNS: { id: ColumnId; name: string }[] = [
  { id: "backlog", name: "Backlog" },
  { id: "todo", name: "To do" },
  { id: "in-progress", name: "In progress" },
  { id: "done", name: "Done" },
];

const PRIO: Record<Task["priority"], string> = {
  High: "bg-danger-soft text-danger",
  Medium: "bg-well text-ink-2",
  Low: "bg-sage-soft text-sage",
};

function TaskCard({ task }: { task: Task }) {
  return (
    <div className="grid gap-3 rounded-lg bg-surface p-4 ring-1 ring-line">
      <p className="text-[13px] leading-snug text-ink">{task.title}</p>
      <div className="flex items-center justify-between">
        <span className={cn("rounded-pill px-2 py-0.5 text-[9.5px] font-medium", PRIO[task.priority])}>{task.priority}</span>
        <span className="font-mono text-[10.5px] text-ink-muted">{task.due}</span>
      </div>
      <div className="h-px w-full bg-line" />
      <div className="flex items-center gap-2">
        <Avatar initials={task.picRef.initials} tone={task.picRef.tone} size={20} />
        <span className="text-[11.5px] text-ink">{task.pic}</span>
        <span className="rounded-pill bg-well px-1.5 py-0.5 font-mono text-[8.5px] uppercase text-ink-muted">PIC</span>
        <span className="flex-1" />
        <Users className="size-3 text-ink-2" />
        <span className="font-mono text-[10.5px] text-ink-2">{task.teamSize} members</span>
      </div>
    </div>
  );
}

export function TaskBoard({ tasks }: { tasks: Task[] }) {
  return (
    <div className="grid grid-cols-4 items-start gap-4">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.column === col.id);
        return (
          <div key={col.id} className="grid content-start gap-2 rounded-lg bg-surface p-3">
            <div className="flex items-center gap-2 px-1 py-1">
              <span className="text-[13.5px] font-medium text-ink">{col.name}</span>
              <span className="flex size-5 items-center justify-center rounded-full bg-well font-mono text-[10.5px] text-ink-2">
                {colTasks.length}
              </span>
              <span className="flex-1" />
              <ChevronDown className="size-[13px] text-ink-muted" />
            </div>
            {colTasks.map((t) => (
              <TaskCard key={t.id} task={t} />
            ))}
          </div>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 5: Create `src/components/dashboard/projects/project-detail-view.tsx`**

```tsx
import { ArrowRight, Pencil, Plus } from "lucide-react";
import type { ProjectDetail } from "@/types";
import { Avatar } from "@/components/avatar";
import { Progress } from "@/components/progress";
import { StatusPill, statusTone } from "@/components/status-pill";
import { Timeline } from "@/components/timeline";
import { Button } from "@/components/ui/button";
import { tasks } from "@/data/tasks";
import { ProjectTabs } from "./project-tabs";
import { ContributorsCard } from "./contributors-card";
import { ApprovalsCard } from "./approvals-card";
import { TaskBoard } from "@/components/dashboard/tasks/task-board";

export function ProjectDetailView({ project, tab }: { project: ProjectDetail; tab: string }) {
  return (
    <div className="grid gap-5">
      <div className="flex items-center gap-1.5 text-[13.5px]">
        <a href="/projects" className="text-ink-2 hover:text-ink">Projects</a>
        <ArrowRight className="size-[13px] text-ink-muted" />
        <span className="text-ink">{project.name}</span>
      </div>
      <div className="flex items-start justify-between gap-6">
        <div className="grid gap-1">
          <div className="flex items-center gap-2.5">
            <h1 className="font-heading text-[32px] font-semibold leading-tight text-ink">{project.name}</h1>
            <StatusPill status={project.status} tone={statusTone(project.status)} />
          </div>
          <p className="text-sm text-ink-2">{project.description}</p>
        </div>
        <Button variant="secondary" className="h-9 gap-2 px-3.5">
          <Pencil className="size-4" />
          Edit
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4 rounded-lg bg-surface px-5 py-4">
        <Meta label="Client" value={project.client} />
        <Meta label="Project manager" value={project.manager} extra="Approves time sheets" />
        <Meta label="Deadline" value={project.deadline} extra={project.weeksLeft} />
        <span className="flex-1" />
        <div className="flex items-center gap-1.5">
          {project.team.map((m) => (
            <Avatar key={m.initials + m.tone} initials={m.initials} tone={m.tone} size={28} />
          ))}
          <span className="pl-1 font-mono text-[11.5px] text-ink-muted">+2 · 5 members</span>
        </div>
        <div className="grid w-[220px] gap-1.5">
          <div className="flex items-center gap-3">
            <Progress pct={project.progress} className="h-2 w-[120px]" />
            <span className="text-[13px] text-ink">{project.progress}% complete</span>
          </div>
          <span className="pl-[132px] font-mono text-[10.5px] text-ink-muted">
            {project.tasksDone} of {project.tasksTotal} tasks
          </span>
        </div>
      </div>
      <ProjectTabs projectId={project.id} tab={tab} />
      {tab === "overview" && (
        <>
          <div className="grid gap-3 rounded-lg bg-surface p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-medium text-ink">Timeline</h3>
              <span className="font-mono text-[11px] text-ink-muted">{project.range}</span>
            </div>
            <Timeline milestones={project.milestones} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <ContributorsCard contributors={project.contributors} />
            <ApprovalsCard
              status={project.approvalsStatus}
              chain={project.approvalChain}
              current={project.approvalCurrent}
              requests={project.approvalRequests}
            />
          </div>
        </>
      )}
      {tab === "team" && <ContributorsCard contributors={project.contributors} />}
      {tab === "tasks" && (
        <>
          <div className="flex items-center justify-between">
            <div className="grid gap-1">
              <h2 className="font-heading text-[22px] font-semibold text-ink">Task board</h2>
              <p className="text-[13px] text-ink-2">
                PIC (person in charge) and team size per card — drag between columns to update progress.
              </p>
            </div>
            <Button className="h-9 gap-2 px-3.5">
              <Plus className="size-4" />
              New Task
            </Button>
          </div>
          <TaskBoard tasks={tasks} />
        </>
      )}
      {tab === "approvals" && (
        <ApprovalsCard
          status={project.approvalsStatus}
          chain={project.approvalChain}
          current={project.approvalCurrent}
          requests={project.approvalRequests}
        />
      )}
    </div>
  );
}

function Meta({ label, value, extra }: { label: string; value: string; extra?: string }) {
  return (
    <div className="grid gap-0.5">
      <span className="font-mono text-[10.5px] uppercase tracking-wide text-ink-muted">{label}</span>
      <span className="text-sm text-ink">{value}</span>
      {extra && <span className="text-xs text-ink-2">{extra}</span>}
    </div>
  );
}
```

Note: `Calendar`, `Users` are intentionally not imported — the meta row uses only the `Meta` helper, `Avatar`, and `Progress`.

- [ ] **Step 6: Create `src/app/(dashboard)/projects/[id]/page.tsx`**

```tsx
import { notFound } from "next/navigation";
import { projectDetail } from "@/data/projects";
import { ProjectDetailView } from "@/components/dashboard/projects/project-detail-view";

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab } = await searchParams;
  if (id !== projectDetail.id) {
    notFound();
  }
  return <ProjectDetailView project={projectDetail} tab={tab ?? "overview"} />;
}
```

- [ ] **Step 7: Create `src/app/(dashboard)/projects/[id]/not-found.tsx`**

```tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ProjectNotFound() {
  return (
    <div className="grid justify-items-center gap-4 py-24 text-center">
      <h1 className="font-heading text-2xl font-semibold text-ink">Project not found</h1>
      <p className="text-sm text-ink-2">That project doesn&apos;t exist or you don&apos;t have access to it.</p>
      <Link href="/projects">
        <Button variant="secondary" className="h-9 px-4">Back to Projects</Button>
      </Link>
    </div>
  );
}
```

- [ ] **Step 8: Verify**

Run: `npm run lint` → clean. Run: `npm run build` → succeeds. Run: `npm run dev` → `/projects/website-refresh`: breadcrumb, header with On-track pill + Edit, meta row, tabs. Overview tab: timeline card (Kickoff/Design sage dots, Build accent, Launch hollow), contributors card, approvals card (chain Submitted ✓ → Coordinator ✓ → Manager ● accent → Archived ○; Week 42 pending with Approve/Reject; Week 41 approved pill). Team tab: contributors card. Tasks tab: board with 4 columns (2/2/3/2 cards, prio pills, PIC, team size) and count badge "9" on the tab. `/projects/nope` → not-found.

- [ ] **Step 9: Commit**

```bash
git add src/components/dashboard/projects src/components/dashboard/tasks "src/app/(dashboard)/projects"
git commit -m "feat: implement project detail page with tabs, timeline, and approvals"
```

---

### Task 9: Task detail + edit task dialogs (board becomes interactive)

**Files:**
- Modify: `src/components/dashboard/tasks/task-board.tsx` (→ client component, cards open dialogs)
- Create: `src/components/dashboard/tasks/task-detail-dialog.tsx` (design 15), `edit-task-dialog.tsx` (design 16)

**Interfaces:**
- Consumes: `taskDetail`, `tasks` (Task 2); `Avatar`, `Modal*`, `Field`, `WellInput`, `WellTextarea` (Task 3).
- Produces: updated `TaskBoard({ tasks })` — now `"use client"`, internally holds `selected: TaskDetail | null` and `editing: boolean`; card click → task detail dialog; "Edit task" button → edit dialog. Same export signature as Task 8 (drop-in).

- [ ] **Step 1: Modify `task-board.tsx` — convert `TaskCard` into a button and add dialog state**

Change the top of the file to `"use client";`, add imports:

```tsx
import { useState } from "react";
import { taskDetail } from "@/data/tasks";
import { TaskDetailDialog } from "./task-detail-dialog";
import { EditTaskDialog } from "./edit-task-dialog";
```

Replace the `TaskCard` root `<div className="grid gap-3 rounded-lg bg-surface p-4 ring-1 ring-line">` with a button carrying the click handler, add `onOpen: (task: Task) => void` to TaskCard props, and replace the `TaskBoard` function body:

```tsx
function TaskCard({ task, onOpen }: { task: Task; onOpen: (task: Task) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(task)}
      className="grid gap-3 rounded-lg bg-surface p-4 text-left ring-1 ring-line transition-shadow hover:ring-accent-strong/40"
    >
      {/* …inner content unchanged from Task 8… */}
    </button>
  );
}

export function TaskBoard({ tasks }: { tasks: Task[] }) {
  const [selected, setSelected] = useState<Task | null>(null);
  const [editing, setEditing] = useState(false);
  return (
    <>
      <div className="grid grid-cols-4 items-start gap-4">
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.column === col.id);
          return (
            <div key={col.id} className="grid content-start gap-2 rounded-lg bg-surface p-3">
              <div className="flex items-center gap-2 px-1 py-1">
                <span className="text-[13.5px] font-medium text-ink">{col.name}</span>
                <span className="flex size-5 items-center justify-center rounded-full bg-well font-mono text-[10.5px] text-ink-2">
                  {colTasks.length}
                </span>
                <span className="flex-1" />
                <ChevronDown className="size-[13px] text-ink-muted" />
              </div>
              {colTasks.map((t) => (
                <TaskCard key={t.id} task={t} onOpen={setSelected} />
              ))}
            </div>
          );
        })}
      </div>
      <TaskDetailDialog
        open={selected !== null}
        onOpenChange={(open) => !open && setSelected(null)}
        task={selected ? taskDetail : null}
        onEdit={() => setEditing(true)}
      />
      <EditTaskDialog
        open={editing}
        onOpenChange={setEditing}
        task={taskDetail}
      />
    </>
  );
}
```

- [ ] **Step 2: Create `src/components/dashboard/tasks/task-detail-dialog.tsx`** (design 15)

```tsx
"use client";

import { Check, ChevronDown, Pencil, Send, Trash2, X } from "lucide-react";
import type { TaskDetail } from "@/types";
import { Avatar } from "@/components/avatar";
import { Modal, ModalFooter } from "@/components/modal";
import { Button } from "@/components/ui/button";

const PRIO_BADGE: Record<string, string> = {
  High: "bg-danger-soft text-danger",
  Medium: "bg-well text-ink-2",
  Low: "bg-sage-soft text-sage",
};

export function TaskDetailDialog({
  open,
  onOpenChange,
  task,
  onEdit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: TaskDetail | null;
  onEdit: () => void;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      {task && (
        <div className="w-[640px] max-w-full">
          <div className="flex items-center justify-between px-6 pt-6 pb-4">
            <span className={`rounded-pill px-2.5 py-1 text-[10px] font-medium ${PRIO_BADGE[task.priority]}`}>
              {task.priority}
            </span>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close"
              className="flex size-[34px] items-center justify-center rounded-md bg-well text-ink-2 hover:text-ink"
            >
              <X className="size-[15px]" />
            </button>
          </div>
          <div className="grid gap-5 px-6 pb-6">
            <div className="grid gap-1">
              <h2 className="font-heading text-[25px] font-semibold text-ink">{task.title}</h2>
              <span className="font-mono text-[11.5px] text-ink-muted">
                TSK-104 · {task.status} · created Nov {task.created}
              </span>
            </div>
            <div className="grid gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">Status · kanban column</span>
              <div className="flex h-10 items-center rounded-md bg-well px-3">
                <span className="mr-2.5 size-2 rounded-full bg-accent-strong" />
                <span className="text-sm text-ink">{task.status}</span>
                <span className="flex-1" />
                <span className="font-mono text-[11px] text-ink-muted">move to update the board</span>
                <ChevronDown className="ml-2 size-[15px] text-ink-2" />
              </div>
            </div>
            <div className="grid gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">Description</span>
              <p className="text-sm leading-relaxed text-ink-2">{task.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2 rounded-md bg-well p-3.5">
                <span className="font-mono text-[10.5px] uppercase tracking-wide text-ink-muted">PIC · person in charge</span>
                <div className="flex items-center gap-2.5">
                  <Avatar initials={task.picRef.initials} tone={task.picRef.tone} size={26} />
                  <div className="grid">
                    <span className="text-[13px] text-ink">Jonas Weber</span>
                    <span className="font-mono text-[10.5px] text-ink-muted">Manager</span>
                  </div>
                </div>
              </div>
              <div className="grid gap-2 rounded-md bg-well p-3.5">
                <span className="font-mono text-[10.5px] uppercase tracking-wide text-ink-muted">Team · {task.team.filter((m) => m.selected).length} members</span>
                <div className="flex items-center gap-2.5">
                  {task.team.slice(0, 2).map((m) => (
                    <Avatar key={m.name} initials={m.ref.initials} tone={m.ref.tone} size={26} />
                  ))}
                  <span className="text-[12.5px] text-ink-2">{task.team.slice(0, 2).map((m) => m.name.split(" ")[0] + " " + m.name.split(" ")[1][0] + ".").join(" · ")}</span>
                </div>
              </div>
            </div>
            <div className="grid gap-3">
              <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">Comments · {task.comments.length}</span>
              {task.comments.map((c) => (
                <div key={c.author} className="flex gap-3">
                  <Avatar initials={c.initials} tone={c.tone} size={24} />
                  <div className="grid flex-1 gap-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[12.5px] font-medium text-ink">{c.author}</span>
                      <span className="font-mono text-[10.5px] text-ink-muted">{c.time}</span>
                    </div>
                    <p className="text-[13px] text-ink-2">{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex h-10 items-center rounded-md bg-well px-3">
              <input placeholder="Add a comment…" className="w-full bg-transparent text-[13.5px] text-ink outline-none placeholder:text-ink-muted" />
              <Button className="h-7 gap-1.5 px-3 text-[13px]">
                <Send className="size-3.5" />
                Post
              </Button>
            </div>
          </div>
          <ModalFooter>
            <Button variant="secondary" className="h-9 gap-2 px-4 bg-transparent text-danger hover:bg-danger-soft/60">
              <Trash2 className="size-4" />
              Delete
            </Button>
            <span className="flex-1" />
            <Button
              variant="secondary"
              className="h-9 gap-2 px-4"
              onClick={() => {
                onOpenChange(false);
                onEdit();
              }}
            >
              <Pencil className="size-4" />
              Edit task
            </Button>
            <Button className="h-9 gap-2 px-4" onClick={() => onOpenChange(false)}>
              <Check className="size-4" />
              Move to Done
            </Button>
          </ModalFooter>
        </div>
      )}
    </Modal>
  );
}
```

- [ ] **Step 3: Create `src/components/dashboard/tasks/edit-task-dialog.tsx`** (design 16)

```tsx
"use client";

import { Calendar, Check, ChevronDown } from "lucide-react";
import type { TaskDetail } from "@/types";
import { Avatar } from "@/components/avatar";
import { Field, WellInput, WellTextarea } from "@/components/field";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function EditTaskDialog({
  open,
  onOpenChange,
  task,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: TaskDetail | null;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      {task && (
        <div className="w-[600px] max-w-full">
          <ModalHeader title="Edit task" onClose={() => onOpenChange(false)} />
          <div className="grid gap-5 px-6 pb-6">
            <p className="text-[13.5px] text-ink-2">Update the task details, its column, and who works on it.</p>
            <Field label="Task name">
              <WellInput defaultValue={task.title} />
            </Field>
            <div className="flex gap-4">
              <Field label="Status" className="flex-1">
                <div className="flex h-10 items-center rounded-md bg-well px-3">
                  <span className="mr-2.5 size-2 rounded-full bg-accent-strong" />
                  <span className="text-sm text-ink">{task.status}</span>
                  <span className="flex-1" />
                  <ChevronDown className="size-[15px] text-ink-2" />
                </div>
              </Field>
              <Field label="Priority" className="flex-1">
                <div className="flex h-10 items-center justify-between rounded-md bg-well px-3">
                  <span className="text-sm text-ink">{task.priority}</span>
                  <ChevronDown className="size-[15px] text-ink-2" />
                </div>
              </Field>
            </div>
            <div className="flex gap-4">
              <Field label="PIC · person in charge" className="flex-1">
                <div className="flex h-10 items-center gap-2.5 rounded-md bg-well px-3">
                  <Avatar initials={task.picRef.initials} tone={task.picRef.tone} size={22} />
                  <span className="truncate text-sm text-ink">Jonas Weber</span>
                  <span className="flex-1" />
                  <ChevronDown className="size-[15px] text-ink-2" />
                </div>
              </Field>
              <Field label="Due date" className="flex-1">
                <div className="flex h-10 items-center gap-2.5 rounded-md bg-well px-3">
                  <Calendar className="size-[15px] text-ink-2" />
                  <span className="text-[13.5px] text-ink">{task.dueFull}</span>
                </div>
              </Field>
            </div>
            <Field label="Description">
              <WellTextarea className="min-h-[52px]" defaultValue={task.description} />
            </Field>
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10.5px] uppercase tracking-wide text-ink-muted">Team · who works on it</span>
                <span className="font-mono text-[11px] text-accent-strong">
                  {task.team.filter((m) => m.selected).length} selected
                </span>
              </div>
              {task.team.map((m) => (
                <div key={m.name} className="flex items-center gap-3 rounded-md bg-well px-3 py-2">
                  <Avatar initials={m.ref.initials} tone={m.ref.tone} size={22} />
                  <div className="grid min-w-0 flex-1">
                    <span className="truncate text-[13.5px] text-ink">{m.name}</span>
                    <span className="truncate font-mono text-[10.5px] text-ink-muted">{m.role}</span>
                  </div>
                  {m.isPic && (
                    <span className="rounded-pill bg-sage-soft px-2 py-0.5 font-mono text-[9px] uppercase text-sage">PIC</span>
                  )}
                  <span
                    className={cn(
                      "flex size-[18px] items-center justify-center rounded-[4px]",
                      m.selected ? "bg-accent-strong" : "bg-transparent ring-1 ring-line",
                    )}
                  >
                    {m.selected && <Check className="size-3 text-on-accent" />}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <ModalFooter>
            <Button variant="secondary" className="h-9 px-4" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <span className="flex-1" />
            <Button className="h-9 gap-2 px-4" onClick={() => onOpenChange(false)}>
              <Check className="size-4" />
              Save changes
            </Button>
          </ModalFooter>
        </div>
      )}
    </Modal>
  );
}
```

- [ ] **Step 4: Verify**

Run: `npm run lint` → clean (watch for unused imports: `X` is unused in edit-task-dialog — remove it). Run: `npm run build` → succeeds. Run: `npm run dev` → `/projects/website-refresh?tab=tasks`: click "Wireframe v2" card → modal 15 (prio badge, TSK-104 sub, status field, PIC/Team boxes, 2 comments, comment input). "Edit task" → modal 16 (team checklist with PIC tag, 2 selected). "Move to Done" / close work.

- [ ] **Step 5: Commit**

```bash
git add src/components/dashboard/tasks
git commit -m "feat: add task detail and edit task dialogs to the board"
```

---

### Task 10: Auth screens — sign-in redesign, sign-up restyle, setup + ready

**Files:**
- Modify: `src/app/(auth)/layout.tsx` (bg + Deco)
- Rewrite: `src/components/auth/sign-in-form.tsx` (design 01)
- Rewrite: `src/components/auth/sign-up-form.tsx` (Tempo restyle)
- Create: `src/app/setup/layout.tsx`, `src/app/setup/page.tsx`, `src/app/setup/ready/page.tsx`

**Interfaces:**
- Consumes: `Brand`, `Deco`, `Field`, `WellInput` (Task 3); `authClient` (existing `src/lib/auth-client`).
- Produces: `SignInForm` (same export name — the existing `(auth)/sign-in/page.tsx` keeps working), `SignUpForm` (same), plus the setup routes.

- [ ] **Step 1: Modify `src/app/(auth)/layout.tsx`** — keep auth check, add chrome:

```tsx
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Deco } from "@/components/deco";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) {
    redirect("/dashboard");
  }
  return (
    <div className="relative min-h-svh bg-bg">
      <Deco />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
```

- [ ] **Step 2: Rewrite `src/components/auth/sign-in-form.tsx`** (design 01; keep Better Auth logic)

```tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Eye } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Brand } from "@/components/brand";
import { Field, WellInput } from "@/components/field";
import { Button } from "@/components/ui/button";

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.1h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.2 3.7-8.6z" />
      <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.2-6.9-5.2l-3.9 3C3.1 21.2 7.2 24 12 24z" />
      <path fill="#FBBC05" d="M5.1 14.2c-.2-.7-.4-1.5-.4-2.2s.1-1.5.4-2.2l-3.9-3C.4 8.4 0 10.1 0 12s.4 3.6 1.2 5.2l3.9-3z" />
      <path fill="#EA4335" d="M12 4.6c2.2 0 3.7 1 4.6 1.8l3.3-3.3C17.9 1.2 15.2 0 12 0 7.2 0 3.1 2.8 1.2 6.8l3.9 3c1-3 3.7-5.2 6.9-5.2z" />
    </svg>
  );
}

export function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("ada@studio.co");
  const [password, setPassword] = useState("••••••••••");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    await authClient.signIn.email(
      { email, password, rememberMe: remember },
      {
        onSuccess: () => router.push("/dashboard"),
        onError: (ctx) => setError(ctx.error.message),
      },
    );
    setLoading(false);
  }

  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <div className="grid w-full max-w-[400px] gap-8">
        <div className="justify-self-center">
          <Brand size="sm" />
        </div>
        <div className="grid gap-6 rounded-lg bg-surface p-7">
          <div className="grid gap-1.5">
            <h1 className="font-heading text-[30px] font-semibold text-ink">Sign in to Tempo</h1>
            <p className="text-sm text-ink-2">Enter your details to keep tracking your week.</p>
          </div>
          <form onSubmit={handleSubmit} className="grid gap-5">
            <Field label="Email">
              <WellInput
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Field>
            <Field
              label="Password"
              hint={
                <button type="button" className="text-[13px] text-accent-strong hover:underline">
                  Forgot password?
                </button>
              }
            >
              <div className="flex h-10 items-center rounded-md bg-well px-3">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-transparent text-sm text-ink outline-none"
                />
                <Eye className="size-4 shrink-0 text-ink-muted" />
              </div>
            </Field>
            <label className="flex items-center gap-2.5">
              <span
                onClick={() => setRemember((r) => !r)}
                className={`flex size-[18px] cursor-pointer items-center justify-center rounded-[4px] ${
                  remember ? "bg-accent-strong" : "ring-1 ring-line"
                }`}
              >
                {remember && <Check className="size-3 text-on-accent" />}
              </span>
              <span className="text-[13.5px] text-ink-2">Keep me signed in</span>
            </label>
            {error && <p className="text-sm text-danger">{error}</p>}
            <Button type="submit" disabled={loading} className="h-10 w-full">
              {loading ? "Signing in…" : "Sign in"}
            </Button>
          </form>
          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="font-mono text-[10.5px] text-ink-muted">OR</span>
            <span className="h-px flex-1 bg-line" />
          </div>
          <Button variant="secondary" className="h-10 w-full gap-2.5" type="button">
            <GoogleMark />
            Continue with Google
          </Button>
        </div>
        <p className="text-center text-[13.5px] text-ink-2">
          New to Tempo?{" "}
          <Link href="/sign-up" className="text-accent-strong hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
```

(`Check` import from lucide-react is needed — add it.)

- [ ] **Step 3: Rewrite `src/components/auth/sign-up-form.tsx`** — keep the Better Auth signUp logic, restyle to Tempo:

```tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Brand } from "@/components/brand";
import { Field, WellInput } from "@/components/field";
import { Button } from "@/components/ui/button";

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
    <div className="flex min-h-svh items-center justify-center p-6">
      <div className="grid w-full max-w-[400px] gap-8">
        <div className="justify-self-center">
          <Brand size="sm" />
        </div>
        <div className="grid gap-6 rounded-lg bg-surface p-7">
          <div className="grid gap-1.5">
            <h1 className="font-heading text-[30px] font-semibold text-ink">Create your account</h1>
            <p className="text-sm text-ink-2">Start tracking time with your team.</p>
          </div>
          <form onSubmit={handleSubmit} className="grid gap-5">
            <Field label="Name">
              <WellInput value={name} onChange={(e) => setName(e.target.value)} required />
            </Field>
            <Field label="Email">
              <WellInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </Field>
            <Field label="Password" hint="min 8 characters">
              <WellInput type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </Field>
            {error && <p className="text-sm text-danger">{error}</p>}
            <Button type="submit" disabled={loading} className="h-10 w-full">
              {loading ? "Creating account…" : "Create account"}
            </Button>
          </form>
        </div>
        <p className="text-center text-[13.5px] text-ink-2">
          Already have an account?{" "}
          <Link href="/sign-in" className="text-accent-strong hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create `src/app/setup/layout.tsx`**

```tsx
import { Deco } from "@/components/deco";

export default function SetupLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-svh bg-bg">
      <Deco />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
```

- [ ] **Step 5: Create `src/app/setup/page.tsx`** (design 09, UI-only)

```tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Eye, KeyRound } from "lucide-react";
import { Brand } from "@/components/brand";
import { Field } from "@/components/field";
import { Button } from "@/components/ui/button";

const CODE_BOXES = ["4", "", "", "", "", ""];

export default function SetupPage() {
  const router = useRouter();
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <div className="grid w-full max-w-[460px] gap-8">
        <div className="justify-self-center">
          <Brand size="sm" />
        </div>
        <div className="grid gap-6 rounded-lg bg-surface p-7">
          <div className="flex gap-2">
            <span className="flex items-center gap-1.5 rounded-pill bg-sage-soft px-2.5 py-1 text-[12.5px] text-sage">
              <Check className="size-3" />
              Enter code
            </span>
            <span className="flex items-center gap-1.5 rounded-pill bg-well px-2.5 py-1 text-[12.5px] text-ink-2">
              <span className="size-2 rounded-full bg-ink-muted" />
              Create password
            </span>
          </div>
          <div className="grid gap-1.5">
            <h1 className="font-heading text-[26px] font-semibold text-ink">Set up your account</h1>
            <p className="text-sm text-ink-2">
              Priya Nair — we emailed a 6-digit code to priya@studio.co.
            </p>
          </div>
          <Field label="Enter 6-digit code">
            <div className="flex gap-2">
              {CODE_BOXES.map((digit, i) => (
                <input
                  key={i}
                  defaultValue={digit}
                  inputMode="numeric"
                  maxLength={1}
                  className={`h-[54px] w-12 rounded-md text-center font-heading text-xl text-ink outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
                    i === 0 ? "bg-accent-soft text-accent-strong" : "bg-well"
                  }`}
                />
              ))}
            </div>
          </Field>
          <button type="button" className="justify-self-start text-[13px] text-accent-strong hover:underline">
            Didn&apos;t get it? Resend code
          </button>
          <div className="h-px w-full bg-line" />
          <div className="grid gap-5">
            <Field label="New password" hint="min 8 characters">
              <div className="flex h-10 items-center rounded-md bg-well px-3">
                <input type="password" defaultValue="••••••••••" className="w-full bg-transparent text-sm text-ink outline-none" />
                <Eye className="size-4 shrink-0 text-ink-muted" />
              </div>
            </Field>
            <Field label="Confirm password">
              <div className="flex h-10 items-center rounded-md bg-well px-3">
                <input type="password" defaultValue="••••••••••" className="w-full bg-transparent text-sm text-ink outline-none" />
                <Eye className="size-4 shrink-0 text-ink-muted" />
              </div>
            </Field>
            <p className="text-[12.5px] text-ink-muted">
              Your password is stored securely and used for future sign-ins.
            </p>
            <Button className="h-10 w-full gap-2" onClick={() => router.push("/setup/ready")}>
              <KeyRound className="size-4" />
              Create password &amp; sign in
            </Button>
          </div>
        </div>
        <p className="text-center text-[13.5px] text-ink-2">
          Already have an account?{" "}
          <Link href="/sign-in" className="text-accent-strong hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Create `src/app/setup/ready/page.tsx`** (design 10, UI-only)

```tsx
import Link from "next/link";
import { Check, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SetupReadyPage() {
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <div className="grid w-full max-w-[420px] gap-4 rounded-lg bg-surface p-8 text-center">
        <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-sage-soft">
          <Check className="size-5 text-sage" />
        </span>
        <div className="grid gap-1.5">
          <h1 className="font-heading text-[26px] font-semibold text-ink">You&apos;re all set, Priya</h1>
          <p className="text-sm text-ink-2">
            Your password was created and your account is active. You&apos;re signed in and ready to log time.
          </p>
        </div>
        <Link href="/dashboard">
          <Button className="h-10 w-full gap-2">
            <LayoutGrid className="size-4" />
            Go to dashboard
          </Button>
        </Link>
        <span className="font-mono text-[11px] text-ink-muted">
          Password updated · Member role · Access granted
        </span>
      </div>
    </div>
  );
}
```

- [ ] **Step 7: Verify**

Run: `npm run lint` → clean (remove the unused `WellInput` import in setup page if lint flags it). Run: `npm run build` → succeeds. Run: `npm run dev` → `/sign-in`: Deco blobs behind, Tempo brand, card per design (prefilled email, password dots, remember checked, OR divider, Google button). Sign in works (Better Auth). `/sign-up` restyled. `/setup`: stepper, code boxes (first filled, accent-soft), passwords, button → `/setup/ready`: check card → "Go to dashboard" → `/dashboard`. Both in dark mode look correct.

- [ ] **Step 8: Commit**

```bash
git add "src/app/(auth)" src/app/setup src/components/auth
git commit -m "feat: redesign auth screens and add setup flow UI"
```

---

### Task 11: Cleanup and final verification

**Files:**
- Delete: `src/data/dashboard.ts` (old stat cards, no longer imported), `.pencil-screens/` (design export dir)
- Check nothing else imports deleted files: `grep -r "data/dashboard" src` must return nothing.

- [ ] **Step 1: Delete leftovers**

```bash
git rm src/data/dashboard.ts
rm -rf .pencil-screens
```

- [ ] **Step 2: Full static verification**

Run: `npm run lint` → clean. Run: `npm run build` → succeeds with no warnings.

- [ ] **Step 3: Visual sweep (dev server, both themes)**

Start `npm run dev` and walk every route, comparing against the spec's screen descriptions:

| Route | Checks |
|---|---|
| `/sign-in` | deco, brand, card, fields, OR divider, Google, footer link |
| `/sign-up` | Tempo restyle, signup still works |
| `/setup`, `/setup/ready` | stepper, code boxes, ready card |
| `/dashboard` | header, filter row, summary + chart, 6-row table, entry + delete dialogs |
| `/employees` | 6 rows, pills, search filters, 3 dialogs (invite flow chains) |
| `/projects` | 5 rows, progress bars, pills, new project dialog |
| `/projects/website-refresh` | breadcrumb, pill title, meta, tabs; overview (timeline/contributors/approvals), team, tasks (board), approvals |
| `/projects/website-refresh?tab=tasks` | board + task detail + edit task dialogs |
| `/projects/nope` | not-found |
| sidebar | active states per route, disabled items, user menu sign-out |
| dark mode | toggle on every route — no hardcoded light colors anywhere |

Fix any visual mismatch inline (small class edits), then re-run lint + build.

- [ ] **Step 4: Commit**

```bash
git add -A
git status   # confirm dev.log is NOT staged; if it is: git rm --cached dev.log
git commit -m "chore: remove superseded dashboard mock data and design exports"
```

- [ ] **Step 5: Wrap-up**

Run the full verification once more (`npm run lint && npm run build`), then report completion against the spec's screen checklist (all 16 screens implemented, which routes serve them, deviations if any).

---

## Self-Review Notes (plan author, pre-handoff)

- **Spec coverage:** 01→Task 10, 02→Task 5, 03/04→Task 5, 05–08→Task 6, 09/10→Task 10, 11/12→Task 7, 13→Task 8, 14→Tasks 8+9, 15/16→Task 9. Tokens/fonts/dark→Task 1, mock data→Task 2, shell→Task 4, cleanup→Task 11. No gaps.
- **Deviations from spec (deliberate):** `/setup*` outside `(auth)` (spec amended); Tasks tab renders board inline at `?tab=tasks` (per spec); period prev/next is label-only (per spec Out of Scope); drag-and-drop not implemented (per spec Out of Scope); Reports/Team/Clients/Invoices/Settings disabled (per spec).
- **Known mock limitations** (per spec): dialogs don't persist; SSO button is display-only; table action buttons (pencil/trash) on employees/projects are no-ops except where a dialog is wired (delete entry, employee edit via pencil, task card click).


