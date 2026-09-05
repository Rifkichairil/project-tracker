import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { eq, inArray } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { project, projectMember, teamMember } from "@/db/schema";
import { sendNotificationEmail } from "@/lib/mail";
import { findMembersById } from "@/lib/email-notify";

/**
 * PATCH /api/projects/[id]/members
 *
 * Set the project's contributor list (project_member junction) in one shot.
 * Body: { memberIds: string[] } — the full team_member_id set the project
 * should have. Idempotent: delete-then-insert on the project's rows.
 * The project manager lives on project.managerId, NOT here — this route
 * never touches it.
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
  const body = await request.json().catch(() => null);
  const memberIds: string[] = Array.isArray(body?.memberIds)
    ? (body.memberIds as unknown[]).filter((x): x is string => typeof x === "string")
    : [];
  if (!Array.isArray(body?.memberIds)) {
    return NextResponse.json({ error: "memberIds is required" }, { status: 400 });
  }

  const proj = await db.select({ id: project.id }).from(project).where(eq(project.id, id)).limit(1);
  if (proj.length === 0) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  if (memberIds.length > 0) {
    const found = await db
      .select({ id: teamMember.id })
      .from(teamMember)
      .where(inArray(teamMember.id, memberIds));
    if (found.length !== memberIds.length) {
      return NextResponse.json(
        { error: "One or more team members do not exist" },
        { status: 400 },
      );
    }
  }

  const existing = await db
    .select({ teamMemberId: projectMember.teamMemberId })
    .from(projectMember)
    .where(eq(projectMember.projectId, id));
  const oldIds = existing.map((r) => r.teamMemberId);
  const newSet = new Set(memberIds);
  const addedIds = memberIds.filter((x) => !oldIds.includes(x));
  const removedIds = oldIds.filter((x) => !newSet.has(x));

  await db.delete(projectMember).where(eq(projectMember.projectId, id));
  if (memberIds.length > 0) {
    await db
      .insert(projectMember)
      .values(
        memberIds.map((teamMemberId) => ({
          id: crypto.randomUUID(),
          projectId: id,
          teamMemberId,
        })),
      )
      .onConflictDoNothing();
  }

  const [projDetail] = await db
    .select({ name: project.name })
    .from(project)
    .where(eq(project.id, id))
    .limit(1);
  const projectName = projDetail?.name ?? "Project";

  const [added, removed] = await Promise.all([
    findMembersById(addedIds),
    findMembersById(removedIds),
  ]);
  await Promise.all([
    ...added.map((m) =>
      sendNotificationEmail({
        to: m.email,
        memberName: m.name,
        subject: `Assigned to project: ${projectName}`,
        title: "You've been assigned",
        headline: `you've been added as a contributor to the project ${projectName}.`,
        rows: [{ label: "Project", value: projectName }],
        cta: { label: "View project", url: `/projects/${id}` },
      }),
    ),
    ...removed.map((m) =>
      sendNotificationEmail({
        to: m.email,
        memberName: m.name,
        subject: `Removed from project: ${projectName}`,
        title: "Removed from project",
        headline: `you've been removed as a contributor from the project ${projectName}.`,
        rows: [{ label: "Project", value: projectName }],
        cta: { label: "View project", url: `/projects/${id}` },
      }),
    ),
  ]);

  return NextResponse.json({ ok: true, memberIds });
}