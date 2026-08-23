import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { and, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { teamMember, timeEntry } from "@/db/schema";

async function sessionMemberId() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const rows = await db
    .select({ id: teamMember.id })
    .from(teamMember)
    .where(eq(teamMember.userId, session.user.id))
    .limit(1);
  return rows[0]?.id ?? null;
}

/** PATCH /api/time-entries/[id] — update fields of an owned entry. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const memberId = await sessionMemberId();
  if (!memberId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json()) as {
    projectId?: string;
    date?: string;
    hours?: number;
    start?: string;
    end?: string;
    description?: string;
    status?: string;
  };

  const values: Record<string, unknown> = { updatedAt: new Date() };
  if (body.projectId) values.projectId = body.projectId;
  if (body.date) values.workDate = body.date;
  if (typeof body.hours === "number" && body.hours > 0) values.hours = String(body.hours.toFixed(1));
  if (body.start) values.startTime = body.start;
  if (body.end) values.endTime = body.end;
  if (body.description !== undefined) values.description = body.description.trim() || null;
  if (body.status) values.status = body.status;

  const [updated] = await db
    .update(timeEntry)
    .set(values)
    .where(and(eq(timeEntry.id, (await params).id), eq(timeEntry.memberId, memberId)))
    .returning();

  if (!updated) return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  return NextResponse.json({ entry: updated });
}

/** DELETE /api/time-entries/[id] — remove an owned entry. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const memberId = await sessionMemberId();
  if (!memberId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [deleted] = await db
    .delete(timeEntry)
    .where(and(eq(timeEntry.id, (await params).id), eq(timeEntry.memberId, memberId)))
    .returning();

  if (!deleted) return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
