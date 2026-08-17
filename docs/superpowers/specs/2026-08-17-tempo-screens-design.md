# ds-tracker — Tempo Screens Implementation Design

**Date:** 2026-08-17
**Status:** Approved
**Design source:** `pencil-new.pen` (Pencil design file, 16 screens + 4 reusable components)

## Goal

Implement all 16 screens from the Pencil design file into the existing Next.js app, matching the design's fonts, colors, and layout, using the Tempo brand. Screens are UI-only backed by mock data — no new database schema in this phase.

## Decisions (confirmed with user)

1. **Data layer:** UI + mock data in TS modules (`src/data/`). No DB migrations.
2. **Branding:** Use "Tempo" everywhere (wordmark, "Sign in to Tempo", titles). Repo/package stays `ds-tracker`.
3. **Routing:** Time sheets replaces the current `/dashboard` overview. Projects at `/projects`, project detail at `/projects/[id]`, employees at `/employees`.
4. **Dark mode:** Light + dark from the design's full token set, with a toggle in the top bar. Default light.
5. **Sidebar items without screens** (Reports, Team, Clients, Invoices, Settings): rendered but disabled.
6. **Screens 09/10** (Set up account, Account ready): UI-only routes under `(auth)`; the standalone sign-up page remains.
7. **Approach:** Map Tempo design tokens onto shadcn/ui semantic tokens; build design-specific components on top. Keep shadcn primitives.

## Design Tokens

From the .pen file (`Mode: Light` / `Mode: Dark`):

| Token | Light | Dark |
|---|---|---|
| `bg` | `#F4EDE2` | `#171310` |
| `surface` | `#FFFCF6` | `#221C16` |
| `well` | `#F6EFE1` | `#2A2319` |
| `ink` | `#2C261E` | `#F0E7D9` |
| `ink-2` | `#6F6555` | `#B5A891` |
| `ink-muted` | `#A3977F` | `#7C6F5C` |
| `line` | `#E3D9C6` | `#3B3225` |
| `accent` | `#AE5A2C` | `#D98758` |
| `accent-soft` | `#F2DFD0` | `#3E271A` |
| `on-accent` | `#FFF6EC` | `#2B170A` |
| `sage` | `#55795F` | `#9FC6A7` |
| `sage-soft` | `#E0E9DE` | `#263528` |
| `danger` | `#B23F2A` | `#E08A74` |
| `danger-soft` | `#F3DCD5` | `#3D241C` |

Radii: `radius-lg` 16px, `radius-md` 10px, `radius-pill` 999px.

Fonts: **Newsreader** (headings, serif), **Geist** (body), **Geist Mono** (uppercase micro-labels, numbers).

### Token wiring

- Define CSS variables `--bg`, `--surface`, `--well`, `--ink`, `--ink-2`, `--ink-muted`, `--line`, `--accent`, `--accent-soft`, `--on-accent`, `--sage`, `--sage-soft`, `--danger`, `--danger-soft` on `:root` (light) and `.dark`.
- Map shadcn semantic tokens onto them in `@theme inline`:
  - `--background: var(--bg)`, `--foreground: var(--ink)`
  - `--card: var(--surface)`, `--card-foreground: var(--ink)`
  - `--popover: var(--surface)`, `--popover-foreground: var(--ink)`
  - `--primary: var(--accent)`, `--primary-foreground: var(--on-accent)`
  - `--secondary: var(--well)`, `--secondary-foreground: var(--ink)`
  - `--muted: var(--well)`, `--muted-foreground: var(--ink-2)`
  - `--accent: var(--accent-soft)`, `--accent-foreground: var(--accent)`
  - `--destructive: var(--danger)`
  - `--border` / `--input`: `var(--line)`
  - `--ring`: `var(--accent)`
  - `--sidebar`* : surface/ink/line equivalents
  - Radius scale: `--radius: 10px` (md), plus `--radius-lg` 16px, `--radius-pill` 999px utilities.
- Font variables: `--font-heading` (Newsreader), `--font-sans` (Geist), `--font-mono` (Geist Mono), loaded via `next/font/google` in the root layout. Tailwind v4 `@theme inline` maps `font-heading`, `font-sans`, `font-mono` utilities.
- Dark mode: `next-themes` provider (`attribute="class"`, default light), `suppressHydrationWarning` on `<html>`, toggle button (sun/moon) in the top bar.

## Routes

```
setup/                  # OUTSIDE route groups: (auth)/layout redirects signed-in users;
  layout.tsx            #   these are UI-only screens and must stay viewable for demos
  page.tsx              # 09 · Set up account (UI-only: stepper, 6-digit code, passwords)
  ready/page.tsx        # 10 · Account ready (UI-only)
(auth)/
  layout.tsx            # bg + shared deco (Deco Sun / Deco Dust), no app chrome
  sign-in/page.tsx      # redesigned to 01 · Sign in
  sign-up/page.tsx      # kept flow, restyled to Tempo
(dashboard)/
  layout.tsx            # AppShell (Tempo sidebar + top bar), auth-protected as today
  dashboard/page.tsx    # 02 · Time sheets (replaces stat-card overview)
  projects/page.tsx     # 11 · Projects
  projects/[id]/page.tsx# 13 · Project detail, tabs via ?tab=overview|team|tasks|approvals
  employees/page.tsx    # 05 · Employees
```

Dialogs (New entry, Delete entry, New/Edit employee, Invite sent, New project, Task detail, Edit task) are **client-state dialogs** rendered on their host page (Radix Dialog under shadcn `Dialog` primitive) — no dedicated routes.

`/projects/[id]?tab=tasks` renders the task board inline (design 14); nav links use that URL. `/projects/[id]` unknown ids render `not-found`.

## Components

### Core (new)

- `components/brand.tsx` — Mark (32px rounded square `accent-soft` + timer icon `accent`) + Wordmark "Tempo" (Newsreader 22–24px, `ink`).
- `components/theme-provider.tsx` + `theme-toggle.tsx` — next-themes wrapper and sun/moon button.
- `components/deco.tsx` — Deco Sun (540px circle `accent-soft`) and Deco Dust (330px blob `#D3DEE6`) for auth pages.
- `components/avatar.tsx` — initials avatar, size variants (20/24/26/28/34), color variants (accent/sage/slate/danger/neutral soft+strong pairs).
- `components/status-pill.tsx` — dot + label with tones: `sage` (Approved/Active/On track), `accent` (Submitted/Invited/Planned), `danger` (Suspended/At risk), `neutral` (Draft/On hold). 11.5px body.
- `components/page-header.tsx` — Title (Newsreader 32–34px) + subtitle (14.5px `ink-2`) + right-side action slot.
- `components/field.tsx` (`MonoField`) — uppercase mono label (11px `ink-muted`) + optional hint right-aligned + input wrapper (`well`, radius-md).
- `components/data-table.tsx` — surface container, header row (mono uppercase 11px), row dividers, footer (count left `ink-muted`, summary right `ink-2`).
- `components/week-chart.tsx` — 7 day columns, bar widths 20px, bar heights from data, accent-soft bars + accent active-day bar + `line`-color zero bars, mono day labels.
- `components/progress.tsx` — track (`well`, 80×6 or 120×8) + fill (accent/sage/danger).
- `components/timeline.tsx` — horizontal line + milestone dots (sage done, accent current, line upcoming).
- `components/kanban.tsx` — column (surface, header name + count + chevron) and card (title, prio pill, due, divider, PIC avatar + name + PIC tag, team size).
- `components/modal.tsx` — shared dialog chrome (surface, radius-lg, header with title + close button in `well`, optional subtitle).
- `components/nav-link.tsx` — sidebar nav item: active (`accent-soft` bg + `accent` icon/text), idle, disabled.

### App shell

- `components/app-shell.tsx` — replaces current `header.tsx`/`sidebar.tsx`:
  - **Sidebar** (240px, `surface`, right hairline): Brand, MENU section (Time sheets, Projects, Reports*, Team*), WORKSPACE section (Clients*, Invoices*), user row (avatar, "Ada Monroe · Product designer", chevron → dropdown with Sign out), ADMIN section (Employees). `*` = disabled items. Section captions mono 10.5px `ink-muted`. Spacer pushes Settings* to bottom above user row.
  - **Top bar** (64px, `surface`, bottom hairline): search input (`well`, "Search entries…" placeholder), bell with accent dot, theme toggle.

### Existing shadcn to add

`dialog`, `select` (native-styled via Radix or simple custom), `checkbox`, `textarea`, `dropdown-menu`. Existing `button`, `input`, `card`, `label` get theme updates for free via token mapping; Button component needs `variant: "well"` (bg `well`, text ink) and `size: "icon"` support.

## Screens

### 01 · Sign in (`/sign-in`)
Centered column (400px) over `bg` + Deco Sun/Dust. Brand (Mark 34 + "Tempo" 24). Card (`surface`, radius-lg, padding 28):
- Title "Sign in to Tempo" (Newsreader 30) + subtitle "Enter your details to keep tracking your week." (14, ink-2)
- EMAIL field (mono label + `well` input, value "ada@studio.co")
- PASSWORD field + "Forgot password?" link (`accent`, 13) right-aligned
- Password input with eye icon (16, `ink-muted`)
- Remember row: 18px `accent` checkbox + "Keep me signed in" (13.5)
- Sign In button (primary, full width)
- Divider with "OR" (mono 10.5)
- SSO button (`well`, full width, Google "G" inline SVG mark + "Continue with Google") — renders only; no OAuth provider configured yet
- Footer: "New to Tempo? Create an account" (`accent` link) → `/sign-up`
Functionality: existing Better Auth sign-in logic kept; error handling inline.

### 02 · Time sheets (`/dashboard`)
- PageHeader: "Time sheets" (34) + "Track time across projects — filtered to October 14 – 20." (14.5); actions: Export (`well`) + New entry (primary, plus icon).
- Filter row: prev/next week (34px `well` chevron buttons) + "October 14 – 20, 2024" (14); right side: "Custom range" pill (`accent-soft` + funnel icon), From/To date inputs (150px `well`), Apply (primary). Mock: period nav updates the label only.
- Summary card (`surface`): left "TOTAL THIS WEEK" (mono 11) / "35.5 h" (38, ink) / "5 days logged · 2 submitted" (13.5); right WeekChart (heights: M 76, T 90.25, W 76, T 57 accent, F 38, S 4, S 4).
- Entries table (`surface`): columns DATE | PROJECT | DESCRIPTION | HOURS | STATUS | actions (140/210/flex/130/120/88). 6 rows:
  - Mon Oct 14 · Acme Studio — Website refresh · Wireframes and homepage copy · 8.0h (09:00–17:00) · Submitted
  - Tue Oct 15 · Acme Studio — Website refresh · Hero illustration review · 8.5h (09:00–17:30) · Approved
  - Tue Oct 15 · Northwind — Brand audit · Competitor research notes · 1.0h (10:00–11:00) · Draft
  - Wed Oct 16 · Acme Studio — Website refresh · Component build-out · 8.0h (09:00–17:00) · Submitted
  - Thu Oct 17 · Fern & Field — Packaging · Label concepts, round two · 6.0h (13:00–19:00) · Draft
  - Fri Oct 18 · Fern & Field — Packaging · Vendor call + print specs · 4.0h (14:00–18:00) · Draft
  - Hours cell: hours (14, ink) + time span (10.5 mono, `ink-muted`). Status: StatusPill (Submitted=accent, Approved=sage, Draft=neutral). Actions: pencil/trash-2 ghost icon buttons.
- Footer: "6 entries" / "35.5 h total".

### 03 · New entry (dialog on `/dashboard`)
640px modal: header "New time sheet entry" (26). Fields: DATE (calendar icon + "Tuesday, October 15"), PROJECT (select, "Acme Studio — Website refresh" + chevron), DESCRIPTION (textarea 80px, "Wireframes and homepage copy…"), START/END side-by-side ("09:00"/"17:30" mono), Duration strip (`accent-soft`: clock icon, "8.5 hours" Newsreader 18 `accent`, "09:00 – 17:30 · auto-calculated" mono 11), NOTES optional input. Divider. Actions: "Discard" (text, `ink-muted`) + Save as Draft (`well`) + Save Entry (primary). Mock: closing discards state.

### 04 · Delete entry (dialog on `/dashboard`)
440px: warn icon (40px `danger-soft` circle + `danger` icon), "Delete this entry?" (22), body text, recap (`well`: project + "Tue, Oct 15 · 10:00 – 11:00 · 1.0 h" mono 11.5), actions Cancel (`well`) + "Delete entry" (danger primary).

### 05 · Employees (`/employees`)
- PageHeader "Employees" (34) + "Manage your team — roles control what each member can access." (14.5); actions: Export (`well`) + New Employee (primary).
- Filter row: search ("Search employees…", 270px `well`), All roles / All statuses selects (`well`, 13), sort pill "Name A–Z" (`well` + arrow-up-down icon).
- Table (`surface`): EMPLOYEE | EMAIL | ROLE | STATUS | LAST ACTIVE | actions. 6 rows: Ada Monroe (Admin, Active, Today), Jonas Weber (Manager, Active, Yesterday), Priya Nair (Member, Active, 2 days ago), Lena Fischer (Manager, Active, 1 hour ago), Tom Hargreaves (Member, **Invited**, —), Diego Santos (Member, **Suspended**, 3 weeks ago). Employee cell: Avatar + name; Role "Admin" in `accent`; StatusPill Active=sage, Invited=accent, Suspended=danger. Actions pencil/trash-2.
- Footer: "6 employees" / "Sorted by name · A–Z".

### 06 · New employee (dialog)
560px: "New employee" (26), subtitle "Add a team member — they'll receive an invite email with a setup code." Fields: FULL NAME, EMAIL, role select (Member + key icon permission note "Log and view own time · access starts after the invite is accepted."), mail info note ("An email with a unique setup code…"). Actions: Cancel (`well`) + "Invite employee" (primary, send icon). Submit opens 08.

### 07 · Edit employee (dialog)
560px: "Edit employee" (26), subtitle "Update details and access for this team member." Name/Email side-by-side (242px each), PASSWORD field with "Leave blank to keep current" hint, ROLE select (dropdown with Admin/Manager/Member + descriptions; Member checked `accent-soft`), STATUS select ("Active"). Actions: Cancel + "Save changes" (primary, check icon).

### 08 · Invite sent (dialog)
560px: sage check icon (40px circle), "Invite sent" (24), body "An email with a unique setup code is on its way to priya@studio.co. Once they enter the code, they'll create their password and sign in." Recap (`well`: "Priya Nair · priya@studio.co" + "Member · Invited · code valid for 24 hours" mono 11.5). Actions: "Resend email" (`well`) + "Done" (primary).

### 09 · Set up account (`/setup`, UI-only)
Column (460px) + deco: Brand, Setup card (`surface`): stepper (Step 1 "Enter code" sage with check; Step 2 "Create password" `well`), "Set up your account" (26), subtitle "Priya Nair — we emailed a 6-digit code to priya@studio.co." (14), ENTER 6-DIGIT CODE label, 6 boxes 48×54 (`accent-soft` box 1 with digit "4" Newsreader 20 `accent`, rest `well`), "Didn't get it? Resend code" (`accent` 13), divider, NEW PASSWORD ("min 8 characters" hint) + CONFIRM PASSWORD inputs with eye icons, note "Your password is stored securely and used for future sign-ins." (12.5 `ink-muted`), primary button "Create password & sign in" (key-round icon). Footer: "Already have an account? Sign in". Inputs are controlled client state; submit → `/setup/ready`.

### 10 · Account ready (`/setup/ready`, UI-only)
Column (420px) + deco: Card: sage check (44px), "You're all set, Priya" (26), body "Your password was created and your account is active. You're signed in and ready to log time." (14), primary "Go to dashboard" (layout-grid icon) → `/dashboard`, note "Password updated · Member role · Access granted" (11 `ink-muted`).

### 11 · Projects (`/projects`)
- PageHeader "Projects" (34) + "Track projects, their teams, and their timelines." (14.5); actions Export (`well`) + New Project (primary).
- Filter row: search "Search projects…", All statuses / All managers selects, sort "Name A–Z".
- Table (`surface`): PROJECT | TIMELINE | TEAM | STATUS | actions. 5 rows:
  - Acme Studio — Website refresh / Acme Studio · Oct 14 – Dec 20 · 45% (accent fill) · 3 avatars + "+2" · On track
  - Northwind — Brand audit / Northwind Co. · Oct 7 – Oct 25 · 80% (sage) · 2 avatars + "+1" · On track
  - Fern & Field — Packaging / Fern & Field · Oct 21 – Nov 29 · 25% (danger) · 3 avatars + "+1" · At risk
  - Harbor — Mobile app / Harbor Labs · Sep 2 – Dec 12 · 70% (sage) · 3 avatars + "+3" · On hold
  - Atlas — Design system / Atlas Corp · Nov 4 – Feb 7 · 10% (danger) · 2 avatars + "+2" · Planned
  - Project cell: name (14 ink) + client (12.5 `ink-muted`). Timeline: dates (12) + progress track/fill (80×6) + pct (11). StatusPill: On track=sage, At risk=danger, On hold=neutral, Planned=accent.
- Footer: "5 projects" / "3 on track · 1 at risk · 1 on hold".

### 12 · New project (dialog)
600px: "New project" (26), subtitle "Set up a project, its timeline, and the contributing team." Fields: PROJECT NAME, CLIENT + PROJECT MANAGER (select, "Jonas Weber · Manager") side-by-side, START DATE + END DATE (calendar inputs, "14 Oct 2024" / "20 Dec 2024", end label "END DATE · ≈10 WEEKS"), DESCRIPTION textarea (56px), TEAM · CONTRIBUTORS label + Add member (primary small), 3 member rows (`well`: checkbox, avatar+initials, name 14, role 11 — Ada/Jonas/Priya). Actions: Cancel + "Create project" (folder-plus icon).

### 13 · Project detail (`/projects/[id]?tab=overview`)
- Breadcrumb: Projects › Website refresh (13.5, arrow icon).
- Header: "Website refresh" (32) + On-track pill, subtitle "Acme Studio — refresh the website, new pages, brand updates, and a component library." (14), Edit button (`well`).
- Meta row (`surface`): CLIENT "Acme Studio" | PROJECT MANAGER "Jonas Weber" + "Approves time sheets" | DEADLINE "Dec 20, 2024" + "6 weeks left" (labels mono 10.5, extras 12 `ink-2`) | team stack (3 avatars + "+2 · 5 members") | progress (120×8 track, 45% fill, "45% complete" + "12 of 26 tasks").
- Tab bar: Overview (active `accent-soft`), Team, Tasks, Approvals (13.5, active `accent`).
- **Overview tab:** Timeline card (`surface`: "Timeline" 15 + "Oct 14 – Dec 20, 2024 · 10 weeks" 11; line 1095×2; milestones Kickoff Oct 14 sage, Design Nov 1 sage, Build Nov 15 accent, Launch Dec 20 line). Lower row: Contributors card (`surface`: 5 members — Ada 12h, Jonas 38.5h "Project manager", Priya 21h, "+2 more members" accent link; Add Member action) + Approvals card (`surface`: "Approval process" + "Awaiting manager review" accent; chain Submitted ✓ → Coordinator ✓ → Manager ● (current, accent-soft) → Archived ○; divider; requests: "Time sheet · Week 42 / Jonas Weber · submitted Oct 19 / 38.5 h" with Approve + Reject buttons; "Time sheet · Week 41 / Priya Nair · approved Oct 18" with Approved pill).
- **Team tab** (extrapolation): Contributors card full-width.
- **Tasks tab** (extrapolation to keep tabs working): renders the task board (design 14) inline.
- **Approvals tab** (extrapolation): Approvals card full-width.

### 14 · Task board (`?tab=tasks` content)
- Tab bar with Tasks active + count badge (18px accent circle, "9", 10 `on-accent`).
- Board header: "Task board" (22) + hint "PIC (person in charge) and team size per card — drag between columns to update progress." (13) + New Task (primary).
- 4 columns (`surface`): Backlog (2), To do (2), In progress (3), Done (2). Cards: title (13), prio pill (High=danger-soft/danger, Medium=well/ink-2, Low=sage-soft/sage, 9.5), "Due <date>" (10.5 `ink-muted`), divider, footer (20px avatar, PIC name 11.5, PIC tag `well` 8.5, users icon + "N members" 10.5).
  - Backlog: Mobile homepage polish (Medium, Dec 2, Priya N., 2); Print spec review (Low, Dec 10, Lena F., 1)
  - To do: Component library docs (Medium, Nov 22, Jonas W., 3); Hero animation (High, Nov 25, Ada M., 2)
  - In progress: Wireframe v2 (High, Nov 18, Jonas W., 2); Brand illustration set (High, Nov 20, Ada M., 3); Copywriting pass (Medium, Nov 19, Priya N., 1)
  - Done: Project kickoff (Low, Oct 14, Ada M., 4); Design audit (Medium, Oct 28, Jonas W., 2)
- Drag-and-drop is **not** implemented (mock phase): cards render statically, clicking opens task detail. Hint copy retained from design.

### 15 · Task detail (dialog)
640px: prio pill (High `danger-soft`) + close. "Wireframe v2" (25), "TSK-104 · In progress · created Nov 12" (11.5 mono). STATUS · KANBAN COLUMN select (dot + "In progress" + "move to update the board" hint + chevron). DESCRIPTION label + text (14 `ink-2`). Info row: PIC box (`well`: caption mono 10.5, avatar JW + "Jonas Weber · Manager") + TEAM · 2 MEMBERS box (avatars + "Jonas W. · Priya N."). Divider. COMMENTS · 2: Jonas "Second pass done — feedback incorporated. Ready for review." 2 h ago; Ada "Looks solid. Moving to build after sign-off." 1 h ago. Comment input (`well` + Post primary). Divider. Actions: Delete (`surface` + `danger` text), Edit task (`well` + pencil), Move to Done (primary + check). Edit task opens 16.

### 16 · Edit task (dialog)
600px: "Edit task" (25) + close, subtitle "Update the task details, its column, and who works on it." Fields: TASK NAME, STATUS + PRIORITY selects side-by-side (dot + "In progress" / "High"), PIC · PERSON IN CHARGE select (avatar JW + "Jonas Weber") + DUE DATE ("Nov 18, 2024") side-by-side, DESCRIPTION textarea (52px), TEAM · WHO WORKS ON IT label + "2 selected" (`accent` 11), 5 member rows (`well`: avatar+initials, name 13.5, role 10.5, PIC tag on Jonas, checkbox — checked Jonas + Priya, unchecked Ada/Lena/Diego). Actions: Cancel + "Save changes" (primary, check).

## Data Flow

- `src/data/entries.ts`, `employees.ts`, `projects.ts`, `tasks.ts`, `approvals.ts`, `user.ts` — typed mock data (types in `src/types/index.ts`).
- Pages are server components; interactive islands (dialogs, filters, search, tabs via `useSearchParams`, theme toggle) are client components.
- Sign-in/up keep Better Auth; the rest of the app uses the current session user ("Ada Monroe") for sidebar display.

## Error Handling

- Default Next.js error boundaries (no custom infrastructure).
- `not-found.tsx` under `(dashboard)/projects/[id]/` for unknown ids.
- Inline form errors on sign-in/sign-up (existing pattern).

## Testing & Verification

- No test framework yet (consistent with prior spec — mock UI phase).
- Verify with `npm run lint`, `npm run build`, and a visual pass in the dev server against the exported design screenshots.
- Accessibility pass: form labels, focus-visible states, dialog focus traps (Radix), aria for icon buttons.

## Out of Scope

- Application database (no new Drizzle schema)
- Email delivery / real invite flow
- Kanban drag-and-drop
- Reports/Clients/Invoices/Settings/Team pages
- Real week navigation (period nav is label-only)

## Cleanup

- Remove `src/components/dashboard/sidebar.tsx`, `header.tsx` (replaced by AppShell), `src/data/dashboard.ts` stat cards, and the old `/dashboard` overview content.
- Delete `.pencil-screens/` export directory after verification.
