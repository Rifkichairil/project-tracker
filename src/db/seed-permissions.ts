/**
 * Seed default permissions for every role × module combination.
 * Run: npx tsx src/db/seed-permissions.ts
 */
import { db } from ".";
import { permission } from "./schema";

const MODULES = ["timesheets", "projects", "team", "tasks", "reports"] as const;

/** Which modules each role can access, and which CRUD verbs they get. */
const DEFAULTS: Record<string, Partial<Record<(typeof MODULES)[number], { c: boolean; r: boolean; u: boolean; d: boolean }>>> = {
  Admin: {
    timesheets: { c: true, r: true, u: true, d: true },
    projects:   { c: true, r: true, u: true, d: true },
    team:       { c: true, r: true, u: true, d: true },
    tasks:      { c: true, r: true, u: true, d: true },
    reports:    { c: true, r: true, u: true, d: true },
  },
  Direktur: {
    timesheets: { c: true, r: true, u: false, d: false },
    projects:   { c: false, r: true, u: false, d: false },
    team:       { c: false, r: true, u: false, d: false },
    tasks:      { c: false, r: true, u: false, d: false },
    reports:    { c: true, r: true, u: true, d: false },
  },
  "General Manager": {
    timesheets: { c: true, r: true, u: false, d: false },
    projects:   { c: true, r: true, u: true, d: false },
    team:       { c: false, r: true, u: false, d: false },
    tasks:      { c: true, r: true, u: true, d: false },
    reports:    { c: true, r: true, u: true, d: false },
  },
  Manager: {
    timesheets: { c: true, r: true, u: true, d: false },
    projects:   { c: true, r: true, u: true, d: false },
    team:       { c: false, r: true, u: false, d: false },
    tasks:      { c: true, r: true, u: true, d: true },
    reports:    { c: true, r: true, u: false, d: false },
  },
  "Project Manager": {
    timesheets: { c: true, r: true, u: true, d: false },
    projects:   { c: false, r: true, u: true, d: false },
    team:       { c: false, r: true, u: false, d: false },
    tasks:      { c: true, r: true, u: true, d: true },
    reports:    { c: true, r: true, u: false, d: false },
  },
  Sales: {
    timesheets: { c: true, r: true, u: false, d: false },
    projects:   { c: true, r: true, u: false, d: false },
    team:       { c: false, r: false, u: false, d: false },
    tasks:      { c: false, r: true, u: false, d: false },
    reports:    { c: false, r: true, u: false, d: false },
  },
  Finance: {
    timesheets: { c: true, r: true, u: false, d: false },
    projects:   { c: false, r: true, u: false, d: false },
    team:       { c: false, r: true, u: false, d: false },
    tasks:      { c: false, r: true, u: false, d: false },
    reports:    { c: true, r: true, u: true, d: false },
  },
  Member: {
    timesheets: { c: true, r: true, u: true, d: true },
    projects:   { c: false, r: true, u: false, d: false },
    team:       { c: false, r: false, u: false, d: false },
    tasks:      { c: true, r: true, u: true, d: false },
    reports:    { c: false, r: false, u: false, d: false },
  },
};

const upserts: Promise<unknown>[] = [];

for (const [role, modules] of Object.entries(DEFAULTS)) {
  for (const mod of MODULES) {
    const flags = modules[mod] ?? { c: false, r: false, u: false, d: false };
    upserts.push(
      db
        .insert(permission)
        .values({
          id: crypto.randomUUID(),
          role,
          module: mod,
          canCreate: flags.c,
          canRead: flags.r,
          canUpdate: flags.u,
          canDelete: flags.d,
        })
        .onConflictDoUpdate({
          target: [permission.role, permission.module],
          set: {
            canCreate: flags.c,
            canRead: flags.r,
            canUpdate: flags.u,
            canDelete: flags.d,
            updatedAt: new Date(),
          },
        }),
    );
  }
}

Promise.all(upserts).then(() => {
  console.log(`Seeded ${upserts.length} permission rows for ${Object.keys(DEFAULTS).length} roles × ${MODULES.length} modules.`);
  process.exit(0);
});
