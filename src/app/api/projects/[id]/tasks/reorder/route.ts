import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { and, eq, inArray } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { task } from "@/db/schema";

const COLUMNS = ["backlog", "todo", "in-progress", "done"] as const;

/**
 * PATCH /api/projects/[id]/tasks/reorder
 *
 * Persist the full ordered list of one column. Body: { column, taskIds }.
 * Each task gets `position = index` (and its `column` set) so the board order
 * survives reload. Tasks no longer in the list (moved to another column) keep
 * their old positions — gaps are harmless, ascending order is what counts.
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = (await request.json().catch(() => null)) as {
    column?: string;
    taskIds?: unknown;
  } | null;
  if (!body || !COLUMNS.includes(body.column as (typeof COLUMNS)[number])) {
    return NextResponse.json({ error: "Invalid column" }, { status: 400 });
  }
  const taskIds =
    Array.isArray(body.taskIds) &&
    body.taskIds.length > 0 &&
    (body.taskIds as unknown[]).every((x) => typeof x === "string")
      ? (body.taskIds as string[])
      : null;
  if (!taskIds) {
    return NextResponse.json({ error: "taskIds is required" }, { status: 400 });
  }

  // Every id must belong to this project — a mismatched list would rewrite
  // another project's board.
  const rows = await db
    .select({ taskId: task.id })
    .from(task)
    .where(and(eq(task.projectId, id), inArray(task.id, taskIds)));
  if (rows.length !== taskIds.length) {
    return NextResponse.json({ error: "Tasks not found" }, { status: 404 });
  }

  // No db.transaction — neon-http driver doesn't support it. Each row is written
  // independently and idempotently; a mid-flight failure heals on the next drop.
  await Promise.all(
    taskIds.map((taskId, position) =>
      db.update(task).set({ column: body.column, position }).where(eq(task.id, taskId)),
    ),
  );

  return NextResponse.json({ ok: true });
}