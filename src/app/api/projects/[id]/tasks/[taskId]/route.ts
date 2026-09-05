import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { and, eq, sql } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { project, task, taskMember } from "@/db/schema";
import { sendNotificationEmail } from "@/lib/mail";
import { findMembersById } from "@/lib/email-notify";

/**
 * PATCH /api/projects/[id]/tasks/[taskId]
 *
 * Update task fields. Any of { title, description, priority, column, dueDate,
 * picId, teamIds } may be present; only provided fields change. When `teamIds`
 * is provided the assignee set is replaced wholesale.
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; taskId: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, taskId } = await params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const [existing] = await db
    .select({ id: task.id, column: task.column, title: task.title })
    .from(task)
    .where(and(eq(task.id, taskId), eq(task.projectId, id)));
  if (!existing) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  const values: Record<string, unknown> = { updatedAt: new Date() };
  if (typeof body.title === "string" && body.title.trim()) values.title = body.title.trim();
  if (typeof body.description === "string") values.description = body.description.trim() || null;
  if (typeof body.priority === "string") values.priority = body.priority;
  if (typeof body.dueDate === "string") values.dueDate = body.dueDate || null;
  if (typeof body.picId === "string") values.picId = body.picId || null;

  // Column change is "append to target column", not "keep your old position" —
  // so a card dropped/moved lands last. Ordering within the column then uses
  // the explicit reorder endpoint.
  if (typeof body.column === "string" && body.column !== existing.column) {
    const [agg] = await db
      .select({ next: sql<number>`coalesce(max(${task.position}) + 1, 0)` })
      .from(task)
      .where(and(eq(task.projectId, id), eq(task.column, body.column)));
    values.column = body.column;
    values.position = agg?.next ?? 0;
  }

  await db.update(task).set(values).where(eq(task.id, taskId));

  // Assignees are a full-set replace when offered. No db.transaction — the
  // neon-http driver doesn't support it; delete+insert self-heals on retry.
  let teamAddedIds: string[] = [];
  let teamRemovedIds: string[] = [];
  if (Array.isArray(body.teamIds)) {
    const teamIds = (body.teamIds as unknown[]).filter((x): x is string => typeof x === "string");
    const existingAssignees = await db
      .select({ teamMemberId: taskMember.teamMemberId })
      .from(taskMember)
      .where(eq(taskMember.taskId, taskId));
    const oldIds = existingAssignees.map((r) => r.teamMemberId);
    const newSet = new Set(teamIds);
    teamAddedIds = teamIds.filter((x) => !oldIds.includes(x));
    teamRemovedIds = oldIds.filter((x) => !newSet.has(x));

    await db.delete(taskMember).where(eq(taskMember.taskId, taskId));
    if (teamIds.length > 0) {
      await db.insert(taskMember).values(
        teamIds.map((teamMemberId) => ({ id: crypto.randomUUID(), taskId, teamMemberId })),
      );
    }
  }

  // Notify newly-assigned/removed assignees + a changed PIC.
  const [proj] = await db
    .select({ name: project.name })
    .from(project)
    .where(eq(project.id, id))
    .limit(1);
  const projectName = proj?.name ?? "Project";
  const taskTitle = typeof body.title === "string" && body.title.trim() ? body.title.trim() : existing.title;

  const toNotify = await findMembersById([...teamAddedIds, ...teamRemovedIds].filter(Boolean));
  await Promise.all(
    toNotify.map((m) =>
      teamRemovedIds.includes(m.id)
        ? sendNotificationEmail({
            to: m.email,
            memberName: m.name,
            subject: `Removed from a task: ${taskTitle}`,
            title: "Removed from a task",
            headline: `you've been removed from the task "${taskTitle}" on ${projectName}.`,
            rows: [
              { label: "Project", value: projectName },
              { label: "Task", value: taskTitle },
            ],
            cta: { label: "View project", url: `/projects/${id}?tab=tasks` },
          })
        : sendNotificationEmail({
            to: m.email,
            memberName: m.name,
            subject: `Assigned to a task: ${taskTitle}`,
            title: "You've been assigned a task",
            headline: `you've been assigned to the task "${taskTitle}" on ${projectName}.`,
            rows: [
              { label: "Project", value: projectName },
              { label: "Task", value: taskTitle },
            ],
            cta: { label: "View task", url: `/projects/${id}?tab=tasks` },
          }),
    ),
  );

  const [updated] = await db.select().from(task).where(eq(task.id, taskId)).limit(1);
  return NextResponse.json({ task: updated });
}

/** DELETE /api/projects/[id]/tasks/[taskId] — remove the task (assignees cascade). */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; taskId: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, taskId } = await params;
  const [deleted] = await db
    .delete(task)
    .where(and(eq(task.id, taskId), eq(task.projectId, id)))
    .returning({ id: task.id });

  if (!deleted) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}