import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { and, asc, eq, gte, lt } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { milestone, project } from "@/db/schema";
import { sendNotificationEmail } from "@/lib/mail";
import { ROLE_GROUPS, findRoleRecipients } from "@/lib/email-notify";

/**
 * PATCH /api/projects/[id]/milestones/[milestoneId]
 *
 * Set the given milestone as the project's current stage. Stages before it are
 * marked done; the target and everything after stay open (the target derives as
 * current) — jumping ahead or back is allowed.
 */
export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string; milestoneId: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, milestoneId } = await params;

  const rows = await db
    .select()
    .from(milestone)
    .where(eq(milestone.projectId, id))
    .orderBy(asc(milestone.position));
  if (rows.length === 0) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }
  const target = rows.find((m) => m.id === milestoneId);
  if (!target) {
    return NextResponse.json({ error: "Milestone not found" }, { status: 404 });
  }

  // Everything strictly before the target is done; the target and everything
  // after stay open, so the target becomes the derived current stage.
  // No db.transaction — neon-http driver doesn't support it. The two updates are
  // idempotent (each fully writes its half of the state), so a mid-flight failure
  // self-heals on the next call.
  await db
    .update(milestone)
    .set({ completedAt: new Date() })
    .where(and(eq(milestone.projectId, id), lt(milestone.position, target.position)));
  await db
    .update(milestone)
    .set({ completedAt: null })
    .where(and(eq(milestone.projectId, id), gte(milestone.position, target.position)));

  const [proj] = await db
    .select({ name: project.name })
    .from(project)
    .where(eq(project.id, id))
    .limit(1);

  const recipients = await findRoleRecipients([...ROLE_GROUPS]);
  await Promise.all(
    recipients.map((r) =>
      sendNotificationEmail({
        to: r.email,
        memberName: r.name,
        subject: `Timeline advanced: ${proj?.name ?? "Project"}`,
        title: "Project timeline advanced",
        headline: `the timeline for ${proj?.name ?? "this project"} moved forward — the current stage is now ${target.name}.`,
        rows: [
          { label: "Project", value: proj?.name ?? "—" },
          { label: "Current stage", value: target.name },
        ],
        cta: { label: "View project", url: `/projects/${id}` },
      }),
    ),
  );

  return NextResponse.json({ ok: true });
}
