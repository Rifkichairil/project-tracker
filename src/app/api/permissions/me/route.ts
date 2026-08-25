import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { permission, teamMember } from "@/db/schema";

/**
 * GET /api/permissions/me — the signed-in user's permissions.
 * Returns [] when no permission rows exist (treated as full access by the client).
 */
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await db
    .select({ role: teamMember.role })
    .from(teamMember)
    .where(eq(teamMember.userId, session.user.id))
    .limit(1);
  if (!rows.length) return NextResponse.json({ permissions: [] });

  const perms = await db
    .select()
    .from(permission)
    .where(eq(permission.role, rows[0].role));

  return NextResponse.json({ permissions: perms });
}
