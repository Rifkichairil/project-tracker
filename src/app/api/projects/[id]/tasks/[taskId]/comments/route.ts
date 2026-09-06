import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { project, task, taskComment, teamMember } from "@/db/schema";
import { extractMentions } from "@/lib/mentions";
import { createNotification } from "@/lib/notify";
import { sendNotificationEmail } from "@/lib/mail";

/**
 * POST /api/projects/[id]/tasks/[taskId]/comments
 *
 * Post a comment on a task. `@FirstName LastName` mentions are resolved to
 * team members by name:
 *   - every mention → in-app notification + email to that member
 *   - the PIC also gets an in-app notification (activity signal, no email)
 *   - the author is never notified about their own comment
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; taskId: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, taskId } = await params;
  const body = (await request.json().catch(() => null)) as { text?: string } | null;
  const text = body?.text?.trim();
  if (!text) {
    return NextResponse.json({ error: "Comment text is required" }, { status: 400 });
  }

  // Author must be a team_member linked to the signed-in user.
  const [author] = await db
    .select({ id: teamMember.id, userId: teamMember.userId, name: teamMember.name })
    .from(teamMember)
    .where(eq(teamMember.userId, session.user.id))
    .limit(1);
  if (!author) {
    return NextResponse.json({ error: "No team member profile for this user" }, { status: 403 });
  }

  const [proj] = await db
    .select({ name: project.name })
    .from(project)
    .where(eq(project.id, id))
    .limit(1);
  const [tk] = await db
    .select({ title: task.title, picId: task.picId })
    .from(task)
    .where(eq(task.id, taskId))
    .limit(1);
  if (!tk) return NextResponse.json({ error: "Task not found" }, { status: 404 });

  const comment = { id: crypto.randomUUID(), taskId, authorMemberId: author.id, text };
  await db.insert(taskComment).values(comment);

  const projectName = proj?.name ?? "Project";
  const taskTitle = tk.title;
  const href = `/projects/${id}?tab=tasks`;
  const members = await db
    .select({ id: teamMember.id, name: teamMember.name, userId: teamMember.userId, email: teamMember.email })
    .from(teamMember);

  const mentioned = extractMentions(text, members).filter((m) => m.id !== author.id);

  // In-app: mentioned users + the PIC (activity on your task).
  const pic = tk.picId && tk.picId !== author.id ? members.find((m) => m.id === tk.picId) : undefined;
  const inAppTargets = new Set<string>();
  for (const m of mentioned) if (m.userId) inAppTargets.add(m.userId);
  if (pic?.userId) inAppTargets.add(pic.userId);

  await Promise.all(
    [...inAppTargets].map((userId) =>
      createNotification(
        userId,
        "New comment on a task",
        `${author.name}: ${text.length > 80 ? text.slice(0, 80) + "…" : text}`,
        href,
      ),
    ),
  );

  // Email: only for @-mentioned members (with a linked userId so the CTA is valid).
  const emailTargets = mentioned.filter((m) => m.userId);
  await Promise.all(
    emailTargets.map((m) =>
      sendNotificationEmail({
        to: m.email,
        memberName: m.name,
        subject: `You've been mentioned in "${taskTitle}"`,
        title: "You've been mentioned",
        headline: `${author.name} mentioned you in the task "${taskTitle}" on ${projectName}.`,
        rows: [
          { label: "Project", value: projectName },
          { label: "Task", value: taskTitle },
        ],
        cta: { label: "View task", url: href },
      }),
    ),
  );

  return NextResponse.json({ comment });
}