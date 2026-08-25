import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { and, desc, eq, gte, lte } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { project, teamMember, timeEntry } from "@/db/schema";

async function sessionMember() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const rows = await db
    .select({ id: teamMember.id })
    .from(teamMember)
    .where(eq(teamMember.userId, session.user.id))
    .limit(1);
  return rows[0] ?? null;
}

/**
 * GET /api/time-entries?from=YYYY-MM-DD&to=YYYY-MM-DD&member=<id>
 * The signed-in member's entries in the range (or another member's when
 * `member` is passed), newest first.
 */
export async function GET(request: Request) {
  const member = await sessionMember();
  if (!member) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const memberId = searchParams.get("member") ?? member.id;

  const rows = await db
    .select({
      e: timeEntry,
      projectName: project.name,
      client: project.client,
      memberName: teamMember.name,
    })
    .from(timeEntry)
    .innerJoin(project, eq(timeEntry.projectId, project.id))
    .innerJoin(teamMember, eq(timeEntry.memberId, teamMember.id))
    .where(
      and(
        eq(timeEntry.memberId, memberId),
        from ? gte(timeEntry.workDate, from) : undefined,
        to ? lte(timeEntry.workDate, to) : undefined,
      ),
    )
    .orderBy(desc(timeEntry.workDate));

  return NextResponse.json({ entries: rows });
}

/** POST /api/time-entries — log time for the signed-in member. */
export async function POST(request: Request) {
  const member = await sessionMember();
  if (!member) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json()) as {
    projectId?: string;
    date?: string;
    hours?: number;
    start?: string;
    end?: string;
    description?: string;
    status?: string;
  };

  if (!body.projectId || !body.date || !(Number(body.hours) > 0)) {
    return NextResponse.json({ error: "Project, date and hours are required" }, { status: 400 });
  }

  const [created] = await db
    .insert(timeEntry)
    .values({
      id: crypto.randomUUID(),
      projectId: body.projectId,
      memberId: member.id,
      workDate: body.date,
      hours: String(Number(body.hours).toFixed(1)),
      startTime: body.start ?? "09:00",
      endTime: body.end ?? "17:00",
      description: body.description?.trim() || null,
      status: body.status === "Submitted" ? "Submitted" : "Draft",
    })
    .returning();

  return NextResponse.json({ entry: created }, { status: 201 });
}
