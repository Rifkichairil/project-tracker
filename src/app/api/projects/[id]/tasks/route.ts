import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { eq, sql } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { project, task, taskMember } from "@/db/schema";
import { sendNotificationEmail } from "@/lib/mail";
import { findMembersById } from "@/lib/email-notify";

/**
 * POST /api/projects/[id]/tasks
 *
 * Create a task on a project's board. Writes the task row plus optional
 * assignee rows (task_member). `picId` is required. Body:
 * { title, description?, priority?, column?, dueDate?, picId, teamIds?[] }
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body.title !== "string" || !body.title.trim()) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  if (typeof body.picId !== "string" || !body.picId) {
    return NextResponse.json({ error: "PIC is required" }, { status: 400 });
  }

  const proj = await db.select().from(project).where(eq(project.id, id)).limit(1);
  if (proj.length === 0) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  // Next position within the target column (append to the end).
  const [agg] = await db
    .select({ next: sql<number>`coalesce(max(${task.position}) + 1, 0)` })
    .from(task)
    .where(eq(task.projectId, id));
  const position = agg?.next ?? 0;

  const taskId = crypto.randomUUID();
  await db.insert(task).values({
    id: taskId,
    projectId: id,
    title: body.title.trim(),
    description: typeof body.description === "string" ? body.description : null,
    priority: body.priority ?? "Medium",
    column: body.column ?? "backlog",
    dueDate: typeof body.dueDate === "string" && body.dueDate ? body.dueDate : null,
    picId: body.picId,
    position,
  });

  const teamIds: string[] = Array.isArray(body.teamIds)
    ? (body.teamIds as string[]).filter((x) => typeof x === "string" && x !== body.picId)
    : [];
  if (teamIds.length > 0) {
    await db.insert(taskMember).values(
      teamIds.map((memberId) => ({
        id: crypto.randomUUID(),
        taskId,
        teamMemberId: memberId,
      })),
    );
  }

  const assigneeIds = [...teamIds, body.picId];
  const assignees = await findMembersById(assigneeIds);
  const projectName = proj[0]?.name ?? "Project";
  await Promise.all(
    assignees.map((m) =>
      sendNotificationEmail({
        to: m.email,
        memberName: m.name,
        subject: `Assigned to a task: ${body.title.trim()}`,
        title: "You've been assigned a task",
        headline: `you've been assigned to the task "${body.title.trim()}" on the project ${projectName}.`,
        rows: [
          { label: "Project", value: projectName },
          { label: "Task", value: body.title.trim() },
        ],
        cta: { label: "View task", url: `/projects/${id}?tab=tasks` },
      }),
    ),
  );

  return NextResponse.json({ ok: true, id: taskId });
}
