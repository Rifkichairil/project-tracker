import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { asc, eq, inArray } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { milestone, project, projectMember, task, teamMember } from "@/db/schema";
import { sendNotificationEmail } from "@/lib/mail";
import { ROLE_GROUPS, findRoleRecipients } from "@/lib/email-notify";

/** GET /api/projects — every project with its team, milestones and tasks. */
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const projects = await db.select().from(project).orderBy(asc(project.startDate));

  const ids = projects.map((p) => p.id);
  const [memberships, projectMilestones, projectTasks] = ids.length
    ? await Promise.all([
        db
          .select({
            projectId: projectMember.projectId,
            memberId: teamMember.id,
            name: teamMember.name,
          })
          .from(projectMember)
          .innerJoin(teamMember, eq(projectMember.teamMemberId, teamMember.id))
          .where(inArray(projectMember.projectId, ids)),
        db
          .select()
          .from(milestone)
          .where(inArray(milestone.projectId, ids))
          .orderBy(asc(milestone.position)),
        db
          .select()
          .from(task)
          .where(inArray(task.projectId, ids))
          .orderBy(asc(task.position)),
      ])
    : [[], [], []];

  const memberNames = new Map(
    (await db.select({ id: teamMember.id, name: teamMember.name }).from(teamMember)).map((r) => [r.id, r.name]),
  );

  return NextResponse.json({
    projects: projects.map((p) => {
      const pTasks = projectTasks.filter((x) => x.projectId === p.id);
      const done = pTasks.filter((t) => t.column === "done").length;
      return {
        ...p,
        managerName: p.managerId ? (memberNames.get(p.managerId) ?? null) : null,
        members: memberships.filter((x) => x.projectId === p.id),
        milestones: projectMilestones.filter((x) => x.projectId === p.id),
        tasks: pTasks,
        progress: pTasks.length > 0 ? Math.round((done / pTasks.length) * 100) : 0,
      };
    }),
  });
}

/** POST /api/projects — create a project. */
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    name?: string;
    client?: string;
    description?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    managerId?: string;
    progress?: number;
    memberIds?: string[];
  };

  const name = body.name?.trim();
  const client = body.client?.trim();
  if (!name || !client || !body.startDate || !body.endDate) {
    return NextResponse.json(
      { error: "Name, client, start date and end date are required" },
      { status: 400 },
    );
  }
  if (body.endDate < body.startDate) {
    return NextResponse.json({ error: "End date must be after start date" }, { status: 400 });
  }

  const [created] = await db
    .insert(project)
    .values({
      id: crypto.randomUUID(),
      name,
      client,
      description: body.description?.trim() || null,
      status: body.status ?? "Planned",
      startDate: body.startDate,
      endDate: body.endDate,
      managerId: body.managerId || null,
    })
    .returning();

  // Seed the team in one pass — manager first so they always appear on top.
  const memberIds = [...new Set([body.managerId, ...(body.memberIds ?? [])].filter(Boolean))] as string[];
  if (memberIds.length > 0) {
    await db
      .insert(projectMember)
      .values(memberIds.map((teamMemberId) => ({
        id: crypto.randomUUID(),
        projectId: created.id,
        teamMemberId,
      })))
      .onConflictDoNothing();
  }

  // Seed the standard timeline — due dates are null until the user sets them.
  const STAGES = ["Proposal", "Approval", "Planning", "Execution", "Completion"];
  await db.insert(milestone).values(
    STAGES.map((name, position) => ({
      id: crypto.randomUUID(),
      projectId: created.id,
      name,
      position,
    })),
  );

  const { managerName } = (await db
    .select({ managerName: teamMember.name })
    .from(teamMember)
    .where(eq(teamMember.id, body.managerId ?? ""))
    .limit(1))[0] ?? { managerName: null };

  const fmtDate = (iso: string) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });

  const roleRecipients = await findRoleRecipients([...ROLE_GROUPS]);
  await Promise.all(
    roleRecipients.map((r) =>
      sendNotificationEmail({
        to: r.email,
        memberName: r.name,
        subject: `New project: ${name}`,
        title: "New project created",
        headline: `a new project was created — ${name} for ${client}.`,
        rows: [
          { label: "Project", value: name },
          { label: "Client", value: client },
          { label: "Manager", value: managerName ?? "—" },
          { label: "Timeline", value: `${fmtDate(body.startDate!)} — ${fmtDate(body.endDate!)}` },
        ],
        cta: { label: "View project", url: `/projects/${created.id}` },
      }),
    ),
  );

  return NextResponse.json({ project: created }, { status: 201 });
}
