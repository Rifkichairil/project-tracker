import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { permission, teamMember } from "@/db/schema";

const MODULES = ["timesheets", "projects", "team", "tasks", "reports"] as const;
const VERBS = ["canCreate", "canRead", "canUpdate", "canDelete"] as const;

/** Only Admins may manage permissions. */
async function requireAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  const rows = await db
    .select({ role: teamMember.role })
    .from(teamMember)
    .where(eq(teamMember.userId, session.user.id))
    .limit(1);
  if (!rows.length || rows[0].role !== "Admin") {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { error: null };
}

/** GET /api/permissions — all permissions grouped by role. */
export async function GET() {
  const authz = await requireAdmin();
  if (authz.error) return authz.error;

  const rows = await db.select().from(permission);
  return NextResponse.json({ permissions: rows });
}

/**
 * POST /api/permissions — bulk upsert permissions.
 * Body: { permissions: { [role]: { [module]: { canCreate, canRead, canUpdate, canDelete } } } }
 */
export async function POST(request: Request) {
  const authz = await requireAdmin();
  if (authz.error) return authz.error;

  const body = (await request.json()) as {
    permissions?: Record<string, Record<string, Record<string, boolean>>>;
  };

  if (!body.permissions) {
    return NextResponse.json({ error: "permissions is required" }, { status: 400 });
  }

  const upserts: Promise<unknown>[] = [];

  for (const [role, modules] of Object.entries(body.permissions)) {
    for (const [mod, flags] of Object.entries(modules)) {
      if (!MODULES.includes(mod as (typeof MODULES)[number])) continue;
      upserts.push(
        db
          .insert(permission)
          .values({
            id: crypto.randomUUID(),
            role,
            module: mod,
            canCreate: Boolean(flags.canCreate),
            canRead: Boolean(flags.canRead),
            canUpdate: Boolean(flags.canUpdate),
            canDelete: Boolean(flags.canDelete),
          })
          .onConflictDoUpdate({
            target: [permission.role, permission.module],
            set: {
              canCreate: Boolean(flags.canCreate),
              canRead: Boolean(flags.canRead),
              canUpdate: Boolean(flags.canUpdate),
              canDelete: Boolean(flags.canDelete),
              updatedAt: new Date(),
            },
          }),
      );
    }
  }

  await Promise.all(upserts);
  return NextResponse.json({ ok: true });
}
